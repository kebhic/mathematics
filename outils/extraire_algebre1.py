"""Relève dans les sources d'Algèbre I les titres d'applications et les énoncés, par chapitre."""
import glob, re, sys, json
src = sys.argv[1]
R = ["I","II","III","IV","V","VI","VII","VIII"]
DOM = [("Blockchain et cryptographie", r"blockchain|crypto"),
 ("Analyse entrées-sorties", r"entrées?-+sorties?|leontief|intersectoriel"),
 ("Apprentissage automatique et profond", r"apprentissage|intelligence artificielle|données massives"),
 ("Économétrie", r"économétrie|séries temporelles|panels"),
 ("Statistique et analyse des données", r"statistique|analyse des données|probabilités|tests de permutation|fisher"),
 ("Finance", r"finance|bancaires"),
 ("Microéconomie", r"microéconomie|activités|pareto"),
 ("Macroéconomie", r"macroéconom|croissance|comptabilité nationale"),
 ("Économie générale", r"économie|modélisation|dynamique"),
 ("Informatique et calcul", r".")]
out = []
for i in range(1, 9):
    fs = sorted(glob.glob(f"{src}/chapitres/ch0{i}/*.qmd")) + glob.glob(f"{src}/chapitres/ch0{i}-*.qmd")
    t = "\n".join(open(f, encoding="utf8").read() for f in fs)
    n = lambda p: len(re.findall(p, t))
    titre = re.search(r"^# (.*?) \{#sec-ch", t, re.M).group(1)
    sec = [s.strip() for f in fs for s in re.findall(r"^## (.*?) \{#sec-", open(f, encoding="utf8").read(), re.M)]
    sec = [s for s in sec if not re.match(r"Tableau|Exercices|Banque", s)]
    ap = []
    for x in re.findall(r'^:::+ *\{\.application title="([^"]*)"', t, re.M):
        d = next(k for k, p in DOM if re.search(p, x.lower()))
        x = x.replace("Application en blockchain et dans les réseaux", "Blockchain et réseaux")
        c = re.sub(r"^Application[^:]*: ", "", x).replace("--", "-").replace(r"$\trans XX$", "XᵀX")
        ap.append({"titre": c[0].upper() + c[1:], "domaine": d})
    out.append({"num": R[i-1], "titre": titre, "sections": [s.replace("--","-").replace("$n$","n").replace(r"$\C[X]$","ℂ[X]").replace(r"$\R[X]$","ℝ[X]") for s in sec],
      "definitions": n(r"\{#def-"), "theoremes": n(r"\{#(?:prp|thm|lem|cor)-"), "exemples": n(r"\{#exm-"), "exercices": n(r"\{#exr-"), "applications": ap})
print(json.dumps({"algebre1": {"domaines": [d for d, _ in DOM], "chapitres": out}}, ensure_ascii=False, indent=1))
