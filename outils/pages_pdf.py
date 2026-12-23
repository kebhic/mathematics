"""Relève dans les PDF la page de chaque chapitre, section et application.
Écrit donnees/pages.yml. À relancer après chaque dépôt d'un nouveau PDF :
    python outils/pages_pdf.py
"""
import re, subprocess, sys, unicodedata, yaml
from pypdf import PdfReader

def norme(s):
    s = unicodedata.normalize("NFKD", s).lower()
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]", "", s)

def signets(pdf):
    r = PdfReader(pdf); out = []
    def va(l, n):
        for x in l:
            if isinstance(x, list): va(x, n + 1)
            else: out.append((n, x.title, r.get_destination_page_number(x) + 1))
    va(r.outline, 0); return out

def texte(pdf):
    return [norme(p) for p in subprocess.run(["pdftotext", "-layout", pdf, "-"],
            capture_output=True, text=True, check=True).stdout.split("\f")]

def chapitres(pdf, titres):
    s = signets(pdf); res = []
    for t in titres:
        i = next((k for k, (n, x, p) in enumerate(s) if norme(x).endswith(norme(t))), None)
        if i is None: res.append(None); continue
        n0, sec = s[i][0], []
        for n, x, p in s[i + 1:]:
            if n <= n0: break
            if n == n0 + 1: sec.append((x, p))
        res.append((s[i][2], sec))
    return res

d = yaml.safe_load(open("donnees/algebre1.yml", encoding="utf8"))["algebre1"]
an = yaml.safe_load(open("donnees/analyse1.yml", encoding="utf8"))["analyse1"]
A, B = "telechargements/Algebre-I.pdf", "telechargements/Analyse-I.pdf"
ca = chapitres(A, [c["titre"] for c in d["chapitres"]]); tx = texte(A)
# Titres abrégés sur le site : ce qu'il faut chercher dans le PDF.
AUTRES = {"Blockchain et réseaux": "enblockchainetdanslesreseaux", "La matrice XᵀX": "lamatrice"}
sortie, manque = {"algebre1": [], "analyse1": []}, []
for k, (c, r) in enumerate(zip(d["chapitres"], ca)):
    assert r, c["titre"]
    deb = r[0]; fin = ca[k + 1][0] if k + 1 < len(ca) and ca[k + 1] else len(tx)
    sec = {norme(re.sub(r"^[\d.]+\s*", "", x)): p for x, p in r[1]}
    ps = []
    for x in c["sections"]:
        p = sec.get(norme(x))
        if p is None: manque.append(("section", c["num"], x))
        ps.append(p or deb)
    pa = []
    for a in c["applications"]:
        n = AUTRES.get(a["titre"], norme(a["titre"]))
        p = next((q + 1 for q in range(deb - 1, fin - 1) if re.search("application.{0,70}" + n, tx[q])), None)
        if p is None: p = next((q + 1 for q in range(deb - 1, fin - 1) if n in tx[q]), None)
        if p is None: manque.append(("application", c["num"], a["titre"]))
        if p and pa and p < pa[-1]: print("ordre :", c["num"], a["titre"], p, pa[-1])
        pa.append(p or deb)
    sortie["algebre1"].append({"num": c["num"], "page": deb, "sections": " ".join(map(str, ps)), "applications": " ".join(map(str, pa))})
# Les pages sont des chaînes : Quarto retire les valeurs répétées des listes.
for c, r in zip(an, chapitres(B, [c["titre"] for c in an])):
    sortie["analyse1"].append({"num": c["num"], "page": r[0] if r else 0,
        "sections": [{"titre": re.sub(r"^[\d.]+\s*", "", x), "page": p} for x, p in r[1]] if r else []})
yaml.safe_dump({"pages": sortie}, open("donnees/pages.yml", "w", encoding="utf8"), allow_unicode=True, sort_keys=False)
print("introuvables :", manque)

# Tableau « Chapitres en lecture » de la page Analyse I.
f = "manuels/analyse-1/index.qmd"; t = open(f, encoding="utf8").read()
for c, r in zip(an, sortie["analyse1"]):
    if r["page"]:
        nom = f"{c['num']}. {c['titre']}"
        t = re.sub(r"(?m)^\| (?:\[" + re.escape(nom) + r"\]\([^)]*\)|" + re.escape(nom) + r") \|",
                   f"| [{nom}](../../{B}#page={r['page']}) |", t)
open(f, "w", encoding="utf8").write(t)

# Tableau du manuel Analyse I : chaque ligne suit la vraie première page du chapitre.
f = "manuels/analyse-1/index.qmd"; s = open(f, encoding="utf8").read()
for _, x, p in signets(B):
    t = norme(re.sub(r"^\d+\s*", "", x))
    s = re.sub(r"(\| \[[IVX]+\. ([^\]]+)\]\([^)]*Analyse-I\.pdf#page=)\d+",
               lambda m: m[1] + (str(p) if norme(m[2]) == t else m[0][len(m[1]):]), s)
open(f, "w", encoding="utf8").write(s)
