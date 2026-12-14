"""Calcule les distances estimées depuis Orx, puis écrit offres.json, offres.csv et known-technos.json pour l'application Vue."""
import json, csv, math, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
ORX = (43.6036, -1.3767)
ROAD_FACTOR = 1.3      # distance routière ≈ vol d'oiseau × 1,3
CAR_KMH, BIKE_KMH = 45, 20

def haversine(a, b):
    r = 6371
    p1, p2 = math.radians(a[0]), math.radians(b[0])
    dp, dl = p2 - p1, math.radians(b[1] - a[1])
    h = math.sin(dp/2)**2 + math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2
    return 2*r*math.asin(math.sqrt(h))

offres = json.loads((ROOT/"data/offres-source.json").read_text())
for i, o in enumerate(offres, 1):
    km = haversine(ORX, (o["lat"], o["lon"])) * ROAD_FACTOR
    o["id"] = i
    o["distance_km"] = round(km, 1)
    o["velo_min"] = round(km / BIKE_KMH * 60)
    o["voiture_min"] = round(km / CAR_KMH * 60)

(ROOT/"data/offres.json").write_text(json.dumps(offres, ensure_ascii=False, indent=2))
cols = [("commune","Commune"),("entite","Entité"),("secteur","Secteur"),("poste","Intitulé du poste"),
        ("contrat","Type de contrat"),("score_techno","Score techno /5"),("score_libre","Score logiciel libre /5"),("salaire","Salaire"),
        ("mission","Mission"),("technos","Technos"),("lien","Lien annonce"),("email","Email contact"),
        ("telephone","Téléphone contact"),("distance_km","Distance route estimée (km)"),
        ("velo_min","Vélo depuis Orx (min, estimé)"),("voiture_min","Voiture depuis Orx (min, estimé)"),
        ("zone","Zone"),("adresse","Adresse"),("publie","Publiée le")]
def fmt(o, k):
    v = o.get(k, "")
    if k == "technos": return ", ".join(v)
    if k == "salaire" and v: return f'{v["min"]}-{v["max"]} k€ {"brut" if v.get("brut") else "non brut"}/an'
    return v

with open(ROOT/"data/offres.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow([c[1] for c in cols])
    for o in offres:
        w.writerow([fmt(o, k) for k, _ in cols])

import re
crit = (ROOT/"SEARCH-CRITERIA.md").read_text()
# Core and secondary technos are both "known" on the map.
line = ",".join(m.rstrip(".") for m in re.findall(r"Technos (?:de cœur|secondaires)\s*:\s*(.+)", crit))
known = []
for t in line.split(","):
    t = re.sub(r"\(.*?\)", "", t).strip()
    known += [t] + [x.strip() for x in t.split("/") if "/" in t and t != "CI/CD"]
(ROOT/"data/known-technos.json").write_text(json.dumps(known, ensure_ascii=False, indent=2))
print(f"{len(offres)} offres écrites")
