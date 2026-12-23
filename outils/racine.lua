-- Recrée, après chaque rendu, la page d'accueil placée à la racine du dépôt.
local e = assert(io.open("outils/accueil-racine.html", "rb")); local t = e:read("a"); e:close()
local s = assert(io.open("index.html", "wb")); s:write(t); s:close()
