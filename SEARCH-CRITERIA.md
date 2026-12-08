# Critères de recherche

Ce fichier pilote le workflow « Mettre à jour les offres ». Modifie-le, puis relance le workflow.

## Profil

- Poste visé : ingénieur logiciel, DevOps, SRE, qualité/tests, sysadmin. Profil Staff Engineer DevEx & Quality.
- Technos maîtrisées : TypeScript, Node.js, JavaScript, React, Vue.js, Python, Bash, Docker, Kubernetes, GitLab CI, GitHub Actions, CI/CD, Pact (contract testing), Cypress, Jest, Linux, AWS, Terraform/CDKTF, Datadog, Backstage, SQL, API REST, Tests automatisés, Kotlin, Go, PHP, Java, Git, Helm, Puppeteer, Testkube.
  Cette liste colore aussi les technos sur la carte (connue = verte, inconnue = grise).
- Mainteneur open source (Pure, LessPass).

## Priorités (scores)

- **score_techno /5** : recouvrement entre les technos de l'offre et la liste ci-dessus.
- **score_libre /5** : 5 = l'employeur contribue aux communs (logiciels libres, Wikipédia, OpenStreetMap) ; 3 = usage affirmé du libre ; 1-2 = libre présent sans engagement ; 0 = rien.
- Le vélo est le mode préféré.

## Zones

Cherche dans **chacune** des trois zones ci-dessous, à chaque passage. Le champ `zone` de l'offre prend la valeur entre crochets.

1. **Zone prioritaire, autour du domicile à Orx (40)** : jusqu'à 40 min en voiture ou à vélo. Isochrones : [voiture 30 min](./data/orx-isochrone-voiture-30min.geojson), [vélo 20 et 40 min](./data/orx-isochrone-velo-40min.geojson).
   - [MACS] Communauté de communes Maremne Adour Côte Sud : toutes les communes (Capbreton, Hossegor, Soustons, Saint-Vincent-de-Tyrosse, Seignosse, Labenne…) ;
   - [Seignanx] Communauté de communes du Seignanx : toutes les communes (Tarnos, Ondres, Saint-Martin-de-Seignanx…) ;
   - [Bayonne] Bayonne et ses communes limitrophes (Anglet, Biarritz, Boucau…) ;
   - [Saint-Pierre-d'Irube] Saint-Pierre-d'Irube et ses communes limitrophes.
2. **[Lasseube] Zone secondaire autour de Lasseube (64)** : jusqu'à 30-40 min en voiture, donc Pau, Oloron-Sainte-Marie et leurs agglomérations. Isochrone : [voiture 30 min](./data/lasseube-isochrone-voiture-30min.geojson).
3. **[Bordeaux] Zone secondaire autour de la gare Saint-Jean de Bordeaux (33)** : Bordeaux et les communes de Bordeaux Métropole joignables en 30-40 min à vélo ou en transport en commun depuis la gare (Bègles, Talence, Mérignac, Pessac, Floirac…). Isochrone : [vélo 30 min](./data/bordeaux-gare-isochrone-velo-30min.geojson).

Les isochrones sont indicatives : l'application filtre déjà les offres par zone de trajet. **En cas de doute sur la distance, garde l'offre** et note le doute dans `geo_precision`. N'écarte une offre pour la distance que si elle est clairement hors des trois zones (par exemple Mont-de-Marsan, Toulouse ou Arcachon).

## Employeurs

Privé, public (mairies, intercommunalités, syndicats, CDG, hôpitaux) et mixte (SEM, SPL).

## Contrats

Tous : CDI, CDD (avec durée), freelance, intérim, alternance, fonction publique.

## Sources

- Secteur public :
  - [emploi-territorial.fr](https://www.emploi-territorial.fr) ;
  - [choisirleservicepublic.gouv.fr](https://www.choisirleservicepublic.gouv.fr) ;
  - Pages recrutement des mairies : voir `data/sources-mairies.md` ;
- Secteur privé :
  - [jobs.makesense.org](https://jobs.makesense.org) ;
  - [welcometothejungle.com](https://www.welcometothejungle.com) ;
  - [hellowork.com](https://www.hellowork.com).

## Règles

- Ne garder que des annonces réellement lues, encore ouvertes, avec leur lien.
- Ne jamais inventer un email, un téléphone ou une offre : laisser vide.
- Mission résumée en 250 mots max, en français, sans le salaire (il a son propre champ).
- Intitulé du poste sans la mention « H/F ».
- Champ `salaire` (parfois appelé « rémunération ») : seulement s'il est écrit dans l'annonce, sinon l'omettre. Format : `{"min": 38, "max": 45, "brut": true}`, en k€ par an (convertir un salaire mensuel × 12). `brut` vaut false si l'annonce donne du net ou ne précise pas.

## Journal des mises à jour

`data/mises-a-jour.md` garde une section `## Mise à jour du JJ/MM/AAAA` par passage, la plus récente en premier. Format : puces, **gras**, `code`, liens https. Les offres ajoutées ou retirées vont dans un bloc ```diff (`+ Titre` pour un ajout, `- Titre` pour un retrait). Sans ajout ni retrait : « Aucune offre ajoutée ni retirée. », sans bloc. Deux passages le même jour : suffixe ` (2e passage)`.

`tests/unit/data.test.js` vérifie ces règles avant chaque commit du workflow, et à chaque push. La dernière section s'affiche dans la cloche de l'application.
