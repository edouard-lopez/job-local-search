# Critères de recherche

Ce fichier pilote le workflow « Mettre à jour les offres ». Modifie-le, puis relance le workflow.

## Profil

- Positionnement : Staff / Senior Engineer en Developer Experience, Platform et Quality Engineering. Voir le CV master (non publié).
- Postes visés, par priorité (intitulés en français ou en anglais) :
  1. Staff / Principal / Senior Engineer, Developer Experience (DevEx), Developer Productivity ;
  2. Platform Engineer, Internal Developer Platform ;
  3. Quality Engineering, Test Architect, SDET, Test Infrastructure ;
  4. Engineering Productivity, Build & CI, Release Engineering ;
  5. DevOps / SRE senior ;
  6. Open Source Program Office (OSPO), Developer Relations / Developer Advocate ;
  7. Lead développeur fullstack TypeScript / Vue / React (second choix).
- À exclure : junior, stage, alternance, technicien support, helpdesk, testeur manuel.
- Technos de cœur : TypeScript, Node.js, JavaScript, Python, Vue.js, React, Pact (contract testing), GitLab CI, GitHub Actions, CI/CD, Docker, Kubernetes, Cypress, Jest, Playwright, Linux, Bash, Tests automatisés, Git.
- Technos secondaires : AWS, Terraform/CDKTF, Helm, Datadog, Backstage, Go, Kotlin, PHP, Java, Testkube, Puppeteer, SQL, API REST.
  Ces deux listes colorent aussi les technos sur la carte (connue = verte, inconnue = grise).
- Mainteneur open source (Pure, LessPass).

## Télétravail

Critère principal. Le champ `teletravail` de l'offre prend une de ces valeurs :

- `complet` : 100 % télétravail ;
- `hybride-1` ou `hybride-2` : 1 ou 2 jours sur site par semaine ;
- `inconnu` : l'annonce ne le dit pas.

Règles :

- Écarte les offres à 3 jours sur site ou plus, et les postes 100 % sur site.
- Garde `inconnu` seulement dans les trois zones ci-dessous, et note le doute dans `geo_precision`.
- Hors des trois zones (Paris, autre ville, France entière, Europe) : garde seulement `complet`, avec `zone: Remote`.
  Une offre `Remote` prend les coordonnées du domicile à Orx (lat 43.6, lon -1.37) et `geo_precision: "télétravail"`.
- Les employeurs étrangers sont acceptés en `complet`, via un contrat de portage ou un « employer of record ».

## Scores

- **score_techno /5** : recouvrement avec les technos. Une techno de cœur compte double.
- **score_profil /5** : 5 = mission transverse à l'échelle d'une organisation (plateforme, qualité, outillage, adoption) ; 3 = poste senior dans une équipe produit ; 1 = poste d'exécution ; 0 = junior ou hors cible.
- **score_libre /5** : 5 = l'employeur contribue aux communs (logiciels libres, Wikipédia, OpenStreetMap) ; 3 = usage affirmé du libre ; 1-2 = libre présent sans engagement ; 0 = rien.
- Signaux positifs à citer dans la mission : entreprise remote-first, mission d'intérêt général, DevEx, plateforme interne, tests de contrat.

## Zones

Le bureau de rattachement doit être dans une des trois zones ci-dessous. Le champ `zone` de l'offre prend la valeur entre crochets, ou `Remote` (voir Télétravail).

1. **Autour du domicile à Orx (40)** : jusqu'à 40 min en voiture ou à vélo. Isochrones : [voiture 30 min](./data/orx-isochrone-voiture-30min.geojson), [vélo 20 et 40 min](./data/orx-isochrone-velo-40min.geojson).
   - [MACS] Communauté de communes Maremne Adour Côte Sud : toutes les communes (Capbreton, Hossegor, Soustons, Saint-Vincent-de-Tyrosse, Seignosse, Labenne…) ;
   - [Seignanx] Communauté de communes du Seignanx : toutes les communes (Tarnos, Ondres, Saint-Martin-de-Seignanx…) ;
   - [Bayonne] Bayonne et ses communes limitrophes (Anglet, Biarritz, Boucau…) ;
   - [Saint-Pierre-d'Irube] Saint-Pierre-d'Irube et ses communes limitrophes.
2. **[Lasseube] Autour de Lasseube (64)** : Pau, Oloron-Sainte-Marie et leurs agglomérations. Isochrone : [voiture 30 min](./data/lasseube-isochrone-voiture-30min.geojson).
3. **[Bordeaux] Bordeaux Métropole** : communes joignables depuis la gare Saint-Jean (Bègles, Talence, Mérignac, Pessac, Floirac…). Isochrone : [vélo 30 min](./data/bordeaux-gare-isochrone-velo-30min.geojson).

**En cas de doute sur la distance, garde l'offre** et note le doute dans `geo_precision` : l'application filtre déjà par zone de trajet.

## Employeurs

Privé, public (mairies, intercommunalités, syndicats, CDG, hôpitaux) et mixte (SEM, SPL).
ESN et cabinets de recrutement : garde l'offre et mets `intermediaire: true`.

## Contrats et salaire

- Contrats : CDI, CDD (avec durée), freelance, fonction publique. Pas d'alternance, de stage ni d'intérim.
- Plancher : **50 k€ brut par an**. Garde une fourchette dont le haut atteint 50 k€ (ex. 48-52 k€). Sans salaire écrit, garde l'offre.

## Sources

Interroge chaque source à chaque passage. Note dans le journal le nombre d'annonces lues par source : une source muette doit se voir.

- Télétravail :
  - [Remotive](https://remotive.com) (API JSON) ;
  - [Remote OK](https://remoteok.com) (API JSON) ;
  - [We Work Remotely](https://weworkremotely.com) (flux RSS) ;
  - [Himalayas](https://himalayas.app) (API JSON) ;
  - [Free-Work](https://www.free-work.com) ;
  - [Jobgether](https://jobgether.com).
- Postes tech et cadres en France :
  - [APEC](https://www.apec.fr) ;
  - [France Travail](https://candidat.francetravail.fr) ;
  - [welcometothejungle.com](https://www.welcometothejungle.com) ;
  - [hellowork.com](https://www.hellowork.com) ;
  - [jobs.makesense.org](https://jobs.makesense.org).
- Libre et intérêt général :
  - [beta.gouv.fr — recrutement](https://beta.gouv.fr/recrutement) ;
  - [Hacker News « Who is hiring? »](https://news.ycombinator.com/submitted?id=whoishiring) (fil du mois, offres REMOTE) ;
  - [Platform Engineering — jobs](https://platformengineering.org/jobs).
- Secteur public :
  - [emploi-territorial.fr](https://www.emploi-territorial.fr) ;
  - [choisirleservicepublic.gouv.fr](https://www.choisirleservicepublic.gouv.fr) ;
  - pages recrutement des mairies : voir `data/sources-mairies.md`.
- Écosystèmes locaux : [Technopole Izarbel](https://www.izarbel.fr), [ADI Nouvelle-Aquitaine](https://www.adi-na.fr), [Bordeaux Technowest](https://www.technowest.com).

## Règles

- Ne garder que des annonces réellement lues, encore ouvertes, avec leur lien.
- Fraîcheur : n'ajoute pas une annonce publiée il y a plus de 30 jours, sauf si sa page montre une actualisation récente. Le champ `publie` est obligatoire.
- Ne jamais inventer un email, un téléphone ou une offre : laisser vide.
- Mission résumée en 250 mots max, en français, sans le salaire (il a son propre champ).
- Intitulé du poste sans la mention « H/F ».
- Champ `salaire` (parfois appelé « rémunération ») : seulement s'il est écrit dans l'annonce, sinon l'omettre. Format : `{"min": 38, "max": 45, "brut": true}`, en k€ par an (convertir un salaire mensuel × 12). `brut` vaut false si l'annonce donne du net ou ne précise pas.

## Journal des mises à jour

`data/mises-a-jour.md` garde une section `## Mise à jour du JJ/MM/AAAA` par passage, la plus récente en premier. Format : puces, **gras**, `code`, liens https. Les offres ajoutées ou retirées vont dans un bloc ```diff (`+ Titre` pour un ajout, `- Titre` pour un retrait). Sans ajout ni retrait : « Aucune offre ajoutée ni retirée. », sans bloc. Deux passages le même jour : suffixe ` (2e passage)`.

`tests/unit/data.test.js` vérifie ces règles avant chaque commit du workflow, et à chaque push. La dernière section s'affiche dans la cloche de l'application.
