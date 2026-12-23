-- Fabrique le rayonnage, le catalogue et les tableaux à partir des fichiers de donnees/.
local M = {}
local S = function(x) return x and pandoc.utils.stringify(x) or "" end
local esc = function(s) return (s:gsub("&","&amp;"):gsub("<","&lt;"):gsub('"',"&quot;")) end
local T = function(x) return esc(S(x)) end
local ETAT = {disponible="Disponible", preparation="En préparation", prevu="Prévu"}
local ICONE = {
 algebre='<path d="M7 4H4v16h3M17 4h3v16h-3"/><path d="M9 9h.01M15 9h.01M9 15h.01M15 15h.01" stroke-width="2.6"/>',
 analyse='<path d="M3 20h18M4 3v17"/><path d="M5 18C10 18 9 6 20 5"/>',
 geometrie='<circle cx="12" cy="13" r="8"/><path d="M5 17 12 5l7 12z"/>',
 topologie='<ellipse cx="12" cy="12" rx="9.5" ry="6"/><path d="M8 11.5c2 2 6 2 8 0M9 12.4c1.600-1.400 4.400-1.400 6 0"/>',
 combinatoire='<path d="M12 5 6 12M12 5l6 7M6 12l-2 7M6 12l4 7M18 12l-4 7M18 12l2 7"/><circle cx="12" cy="5" r="1.600"/><circle cx="6" cy="12" r="1.600"/><circle cx="18" cy="12" r="1.600"/>',
 probabilites='<path d="M2 20h20"/><path d="M3 18.500c5 0 5-13 9-13s4 13 9 13"/>',
 statistique='<path d="M3 21h18"/><path d="M5 17 19 6"/><path d="M6 13h.01M9 16h.01M12 9h.01M15 12h.01M18 5h.01" stroke-width="2.800"/>',
 approfondissements='<path d="M18 4H7l6 8-6 8h11"/>',
 recherche='<path d="M5 6h14M12 6v14M8 20h8"/><circle cx="5" cy="6" r="1.600"/><circle cx="19" cy="6" r="1.600"/>'}
local function icone(id) return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'..(ICONE[id] or "")..'</svg>' end

-- Ancre d'un volume dans le catalogue, et adresse où mène un clic sur ce volume.
local ACC = {["à"]="a",["â"]="a",["é"]="e",["è"]="e",["ê"]="e",["î"]="i",["ô"]="o",["ù"]="u",["û"]="u",["ç"]="c",["É"]="e"}
local function ancre(x) return "v-"..(S(x):gsub("[\195][\128-\191]", ACC):lower():gsub("[^%w]+","-")) end
local function cible(v, rac) return rac..(v.lien and S(v.lien) or "manuels/index.html#"..ancre(v.titre)) end
local PDF = {algebre1="telechargements/Algebre-I.pdf", analyse1="telechargements/Analyse-I.pdf"}
local function nombre(x, k) local i = 0; for m in S(x):gmatch("%d+") do i = i + 1; if i == k then return m end end end
local function pdf(rac, livre, page, texte)
  return '<a href="'..rac..PDF[livre]..'#page='..S(page)..'">'..texte..'</a>' end

local function rayonnage(rac)
  local h, n = {'<div class="rayonnage">'}, 0
  for _, c in ipairs(M.collections) do
    local id = S(c.id)
    h[#h+1] = '<section class="rayon c-'..id..'"><div class="livres">'
    for _, v in ipairs(c.volumes) do
      n = n + 1
      local e, ti = S(v.etat), T(v.titre)
      local fiche = ' data-titre="'..ti..'" data-niveau="'..T(v.niveau)..'" data-etat="'..ETAT[e]..'" data-sujet="'..T(v.sujet)..'" data-collection="'..T(c.nom)..'"'
      if v.pages then fiche = fiche..' data-pages="'..T(v.pages)..'"' end
      h[#h+1] = '<a href="'..cible(v, rac)..'" class="dos '..e..'"'..fiche..' aria-label="'..ti..', '..T(v.niveau)..', '..ETAT[e]:lower()..'"><span class="dos-titre">'..ti..'</span><span class="dos-niveau">'..(T(v.niveau):gsub("Post%-doctorat","PD"):gsub("Doctorat","D"))..'</span></a>'
    end
    h[#h+1] = '</div><h3><a href="'..rac..'manuels/index.html#'..id..'">'..icone(id)..T(c.nom)..'</a></h3></section>'
  end
  h[#h+1] = '</div><div class="fiche-livre" aria-live="polite"></div>'
  return table.concat(h)
end

local function catalogue(rac)
  local h = {}
  for _, c in ipairs(M.collections) do
    local id = S(c.id)
    h[#h+1] = '<section class="collection c-'..id..'" id="'..id..'"><h2>'..icone(id)..T(c.nom)..'</h2><ul>'
    for _, v in ipairs(c.volumes) do
      local e, ti = S(v.etat), T(v.titre)
      if v.lien then ti = '<a href="'..rac..S(v.lien)..'">'..ti..'</a>' end
      h[#h+1] = '<li id="'..ancre(v.titre)..'" class="'..e..'" data-etat="'..e..'"><span class="v-titre">'..ti..'</span><span class="v-sujet">'..T(v.sujet)..'</span><span class="v-niveau">'..T(v.niveau)..'</span><span class="v-etat">'..ETAT[e]..'</span></li>'
    end
    h[#h+1] = '</ul></section>'
  end
  return table.concat(h)
end

local function parcours(rac)
  local NIV = {"L1","L2","L3","M1","M2","Doctorat","Post-doctorat"}
  local h = {'<ol class="niveaux">'}
  for _, n in ipairs(NIV) do
    h[#h+1] = '<li><h2>'..n..'</h2><ul>'
    for _, c in ipairs(M.collections) do for _, v in ipairs(c.volumes) do if S(v.niveau) == n then
      local ti = T(v.titre)
      ti = '<a href="'..cible(v, rac)..'">'..ti..'</a>'
      h[#h+1] = '<li class="c-'..S(c.id)..' '..S(v.etat)..'">'..icone(S(c.id))..'<div><strong>'..ti..'</strong><span>'..T(v.sujet)..'</span></div></li>'
    end end end
    h[#h+1] = '</ul></li>'
  end
  h[#h+1] = '</ol>'
  return table.concat(h)
end

local function chapitres(rac)
  local h = {'<ol class="chapitres">'}
  for i, c in ipairs(M.algebre1.chapitres) do
    local s, p = {}, M.pages.algebre1[i]
    for k, x in ipairs(c.sections) do s[#s+1] = '<li>'..pdf(rac, "algebre1", nombre(p.sections, k), T(x))..'</li>' end
    h[#h+1] = '<li><span class="num">'..T(c.num)..'</span><div><h3>'..pdf(rac, "algebre1", p.page, T(c.titre))..'</h3><p class="compte">'..S(c.definitions)..' définitions, '..S(c.theoremes)..' théorèmes et propositions, '..S(c.exemples)..' exemples, '..S(c.exercices)..' exercices numérotés, '..#c.applications..' applications</p><details><summary>Sections</summary><ul>'..table.concat(s)..'</ul></details></div></li>'
  end
  h[#h+1] = '</ol>'
  return table.concat(h)
end

local function matrice(rac)
  local h = {'<div class="defile"><table class="matrice"><thead><tr><th scope="col">Domaine</th>'}
  for i, c in ipairs(M.algebre1.chapitres) do h[#h+1] = '<th scope="col">'..pdf(rac, "algebre1", M.pages.algebre1[i].page, '<abbr title="'..T(c.titre)..'">'..T(c.num)..'</abbr>')..'</th>' end
  h[#h+1] = '<th scope="col">Total</th></tr></thead><tbody>'
  for _, d in ipairs(M.algebre1.domaines) do
    local dn, tot, l = S(d), 0, {}
    for _, c in ipairs(M.algebre1.chapitres) do
      local k = 0
      for _, a in ipairs(c.applications) do if S(a.domaine) == dn then k = k + 1 end end
      tot = tot + k
      l[#l+1] = k > 0 and '<td><span class="n n'..math.min(k,8)..'">'..k..'</span></td>' or '<td></td>'
    end
    h[#h+1] = '<tr><th scope="row"><a href="#'..dn:lower():gsub("[^%w]","-")..'">'..esc(dn)..'</a></th>'..table.concat(l)..'<td class="tot">'..tot..'</td></tr>'
  end
  h[#h+1] = '</tbody></table></div>'
  for _, d in ipairs(M.algebre1.domaines) do
    local dn = S(d)
    h[#h+1] = '<section class="domaine" id="'..dn:lower():gsub("[^%w]","-")..'"><h2>'..esc(dn)..'</h2><ul>'
    for i, c in ipairs(M.algebre1.chapitres) do for k, a in ipairs(c.applications) do if S(a.domaine) == dn then
      h[#h+1] = '<li>'..pdf(rac, "algebre1", nombre(M.pages.algebre1[i].applications, k), T(a.titre))..' <span>Algèbre I, chap. '..T(c.num)..'</span></li>' end end end
    h[#h+1] = '</ul></section>'
  end
  return table.concat(h)
end

local function programme(rac)
  local h = {'<ol class="chapitres programme">'}
  for i, c in ipairs(M.analyse1) do
    local p, ti, sec = M.pages.analyse1[i], T(c.titre), {}
    local paru = tonumber(S(p.page)) > 0
    if paru then
      ti = pdf(rac, "analyse1", p.page, ti)
      for _, x in ipairs(p.sections) do sec[#sec+1] = '<li>'..pdf(rac, "analyse1", x.page, T(x.titre))..'</li>' end
    end
    h[#h+1] = '<li><span class="num">'..T(c.num)..'</span><div><h3>'..ti..'</h3><p class="compte">'..(paru and "Paru, à lire dans le PDF" or "À paraître")..'</p><dl><dt>Socle</dt><dd>'..T(c.socle)..'</dd><dt>Prolongements</dt><dd>'..T(c.ajouts)..'</dd><dt>Applications</dt><dd>'..T(c.eco)..'</dd></dl>'
      ..(paru and '<details><summary>Sections</summary><ul>'..table.concat(sec)..'</ul></details>' or "")..'</div></li>'
  end
  h[#h+1] = '</ol>'
  return table.concat(h)
end

local F = {rayonnage=rayonnage, catalogue=catalogue, parcours=parcours, chapitres=chapitres, matrice=matrice, programme=programme}
return {{Meta = function(m) M = m end}, {Div = function(d)
  for k, f in pairs(F) do if d.classes:includes("auto-"..k) then
    return pandoc.RawBlock("html", f(d.attributes["racine"] or "")) end end
end}}
