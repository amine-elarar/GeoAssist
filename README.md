# GeoAssist

GeoAssist est une application web de gestion d'interventions géolocalisées. Elle permet à un client de gérer ses sites, de créer et suivre ses interventions et de consulter des statistiques par secteur. Un technicien peut renseigner sa disponibilité et sa position, rechercher les interventions proches sur une carte, accepter une mission puis la démarrer, la terminer et ajouter des notes.

Le projet est séparé en deux applications :

- `Back-end/` : API REST Node.js / Express / MongoDB (Mongoose).
- `Front-end/` : interface React / Vite avec cartes Leaflet.

> Le dossier `src/` et le `package.json` à la racine sont un ancien backend d'authentification conservé pour historique. Ils ne font pas partie de l'application active. **Ne lancez pas `npm run dev` à la racine** : utilisez toujours `Back-end/` et `Front-end/`.

---

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Architecture](#architecture)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration](#configuration)
- [Données de démonstration](#données-de-démonstration)
- [Lancement](#lancement)
- [Tests et vérifications](#tests-et-vérifications)
- [Règles métier](#règles-métier)
- [Documentation](#documentation)
- [Sécurité](#sécurité)
- [Limites connues](#limites-connues)
- [Dépannage](#dépannage)

---

## Fonctionnalités

### Client

- Connexion sécurisée par JWT.
- Tableau de bord avec compteurs (sites, interventions ouvertes, en cours, terminées).
- Création, modification et liste de ses sites.
- Carte Leaflet des sites et des interventions.
- Création d'une intervention sur l'un de ses sites.
- Liste filtrable des interventions par statut et par secteur.
- Détail d'une intervention : site, secteur, technicien, journal et notes.
- Statistiques par secteur avec filtre de période.

### Technicien

- Tableau de bord avec disponibilité, mission active et nombre d'interventions proches.
- Mise à jour de la disponibilité.
- Mise à jour de la position (saisie manuelle ou géolocalisation du navigateur).
- Recherche des interventions ouvertes dans un rayon de 0,1 à 50 km.
- Carte Leaflet avec la position du technicien, les interventions proches et les distances.
- Acceptation d'une intervention dans la limite du rayon.
- Démarrage et clôture de la mission active.
- Consultation du journal et ajout de notes de mission.

### Visiteur

- Consultation de la liste publique des secteurs (filtre `isActive`).
- Inscription publique : comptes `CLIENT` ou `TECHNICIEN`, puis connexion vers le dashboard correspondant.

---

## Architecture

```text
GeoAssist/
├── Back-end/
│   ├── src/
│   │   ├── config/          # connexion MongoDB
│   │   ├── constances/      # rôles CLIENT / TECHNICIEN
│   │   ├── controllers/     # logique métier
│   │   ├── middlewares/     # authentification JWT et rôles
│   │   ├── models/          # schémas Mongoose
│   │   ├── routes/          # routes Express
│   │   ├── seed/            # données de démonstration idempotentes
│   │   ├── validations/     # schémas Joi
│   │   ├── app.js           # application Express
│   │   └── server.js        # démarrage du serveur
│   ├── tests/               # test de santé de l'API
│   ├── Dockerfile
│   └── package.json
├── Front-end/
│   ├── src/
│   │   ├── components/      # layout, carte, détails d'intervention
│   │   ├── constants/       # statuts et libellés
│   │   ├── context/         # session et authentification
│   │   ├── pages/           # Login, dashboards Client et Technicien
│   │   ├── routes/          # routes protégées et redirections
│   │   └── services/        # appels Axios organisés par domaine
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── API.md
│   ├── MODELS.md
│   ├── GEOJSON.md
│   ├── UML.md
│   └── DEPLOYMENT.md
├── .env.example
├── docker-compose.yml
└── README.md
```

Flux général :

1. Le frontend envoie une requête Axios avec le token JWT.
2. Le middleware d'authentification vérifie le token.
3. Le middleware de rôle autorise ou refuse l'action.
4. La validation Joi vérifie les données.
5. Le contrôleur applique les règles métier et interroge MongoDB.
6. La réponse JSON est affichée par React Query.

---

## Prérequis

- **Node.js 20 LTS ou plus récent** (le projet utilise `node:test` et Vite 8).
- **npm**.
- **MongoDB** :
  - installation locale, ou
  - cluster MongoDB Atlas.
- Un navigateur récent.
- Une connexion Internet pour les tuiles OpenStreetMap des cartes.
- **Docker et Docker Compose** (optionnel, pour le lancement conteneurisé).

---

## Installation

Depuis la racine du projet :

```bash
cd GeoAssist

cp .env.example .env
cp Front-end/.env.example Front-end/.env

cd Back-end
npm install

cd ../Front-end
npm install
```

> Sous Windows, utilisez `copy` au lieu de `cp` si votre terminal ne dispose pas de `cp`.

Le backend lit le fichier `.env` **à la racine du projet**. Le frontend lit `Front-end/.env`.

---

## Configuration

### Backend — `.env` à la racine

```env
PORT=4090
MONGO_URI=mongodb://127.0.0.1:27017/geoassist
JWT_KEY=replace_me_with_a_long_random_secret
FRONTEND_URL=http://localhost:5173
```

| Variable | Rôle |
| --- | --- |
| `PORT` | Port du serveur Express (4090 par défaut dans les exemples). |
| `MONGO_URI` | Chaîne de connexion MongoDB, avec le nom de la base. |
| `JWT_KEY` | Secret de signature des tokens. Utilisez une valeur longue et aléatoire. |
| `FRONTEND_URL` | Origine(s) autorisée(s) par CORS. Plusieurs valeurs séparées par des virgules, sans slash final. |

Exemple Atlas :

```env
MONGO_URI=mongodb+srv://utilisateur:mot_de_passe@cluster.mongodb.net/geoassist
```

### Frontend — `Front-end/.env`

```env
VITE_API_URL=http://localhost:4090/api
```

L'URL doit inclure le suffixe `/api`.

---

## Données de démonstration

Le seed est **idempotent** : il ne supprime aucune donnée et ne recrée pas les documents déjà présents. Il crée :

- 5 secteurs : Kenitra, Rabat, Machraa Belksiri et Salé (actifs), Khemisset (inactif).
- 2 clients.
- 2 techniciens avec une position GeoJSON.
- 4 sites.
- 6 interventions : ouvertes, terminée et en cours.

```bash
cd Back-end
npm run seed
```

Comptes créés (mot de passe commun : `Password123!`) :

| Rôle | Email |
| --- | --- |
| Client | `client@geoassist.ma` |
| Client | `client2@geoassist.ma` |
| Technicien | `technicien@geoassist.ma` |
| Technicien | `technicien2@geoassist.ma` |

> Changez ces mots de passe avant toute utilisation réelle. Le seed ne remplace pas le mot de passe d'un compte déjà existant.

---

## Lancement

### 1. Démarrer MongoDB

Avec une installation locale :

```bash
mongod
```

Ou utilisez un cluster MongoDB Atlas et renseignez `MONGO_URI`.

### 2. Démarrer le backend

```bash
cd Back-end
npm run dev
```

Le serveur écoute sur `http://localhost:4090`.

Vérification rapide :

```bash
curl http://localhost:4090/api/test
```

Réponse attendue : `Server works`.

### 3. Démarrer le frontend

Dans un second terminal :

```bash
cd Front-end
npm run dev
```

Ouvrez l'URL affichée par Vite, généralement `http://localhost:5173`.

Connectez-vous avec un compte de démonstration : le client arrive sur `/client/dashboard`, le technicien sur `/technicien/dashboard`.

### Démarrage sans rechargement automatique

```bash
cd Back-end
npm start
```

---

## Lancer avec Docker

Docker Compose démarre uniquement le backend et le frontend. MongoDB Atlas reste externe : `MONGO_URI` et `JWT_KEY` sont lus dans le `.env` racine.

```bash
docker compose up --build
```

- Frontend : `http://localhost:5173`
- Backend : `http://localhost:4090`
- Santé : `http://localhost:4090/api/test`

Le frontend est compilé avec `VITE_API_URL`, qui vaut par défaut `http://localhost:4090/api`. Pour utiliser une autre URL :

```bash
VITE_API_URL=http://localhost:4090/api docker compose up --build
```

Arrêt :

```bash
docker compose down
```

Aucun conteneur MongoDB n'est créé.

---

## Tests et vérifications

### Tests backend

```bash
cd Back-end
npm test
```

Le projet contient un seul test de santé (`Back-end/tests/health.test.js`). Il utilise `node:test`, `assert` et `supertest`, importe l'application Express directement et vérifie que `GET /api/test` répond `200` avec `Server works`. Aucune base MongoDB n'est nécessaire.

### Vérifications frontend

```bash
cd Front-end
npm run lint
npm run build
```

Le lint et le build Vite doivent se terminer sans erreur. Le projet n'a pas de suite de tests unitaires frontend dédiée ; la validation repose sur ESLint et le build de production.

---

## Règles métier

- L'inscription publique accepte les rôles `CLIENT` et `TECHNICIEN`. Un technicien créé ainsi démarre indisponible et sans position ; il les renseigne depuis son dashboard.
- Un site appartient à un seul client. Seul son propriétaire peut le lire ou le modifier.
- Un site ne peut être créé que dans un secteur actif.
- Après la première intervention d'un site, son **secteur** et sa **position** ne sont plus modifiables. Le nom et l'adresse restent modifiables.
- Une intervention ne peut être créée que par le client propriétaire du site, et seulement si le secteur est actif.
- À la création, l'intervention copie le secteur et la position du site. Elle démarre avec le statut `à prendre en charge` et une première entrée de journal.
- Un client ne voit que ses interventions. Un technicien ne voit que les interventions qui lui sont assignées dans la liste principale.
- La recherche proche renvoie au maximum 5 interventions ouvertes, triées par distance, dans un rayon de 0,1 à 50 km.
- La recherche proche est consultable même si le technicien est indisponible ; l'acceptation, elle, exige `disponible = true`.
- L'acceptation vérifie la position, l'absence de mission active et le rayon. La mise à jour est atomique et un index unique empêche deux missions actives pour le même technicien.
- Les transitions autorisées sont : `affectée` → `en_cours`, puis `en_cours` → `terminee`. Aucune autre transition n'est acceptée.
- La clôture renseigne `closedAt` et libère le technicien (`missionActive = false`).
- Seul le technicien assigné peut démarrer, terminer ou ajouter une note.
- Une note ne peut plus être ajoutée après la clôture de l'intervention.
- Les statistiques sont réservées aux clients et portent sur leurs propres interventions. La période filtre la **date de création**. La durée moyenne est calculée entre `createdAt` et `closedAt` pour les interventions terminées.
- Un secteur désactivé bloque la création de nouveaux sites et de nouvelles interventions. Les interventions déjà existantes restent visibles et peuvent être terminées. C'est l'interprétation retenue faute de règle explicite dans le cahier des charges.

---

## Documentation

- [API REST](docs/API.md) : endpoints, rôles, corps de requête, réponses et erreurs.
- [Carte du projet](docs/PROJECT_MAP.md) : guide débutant complet, fichiers, workflows et checklist de revue.
- [Modèles de données](docs/MODELS.md) : champs Mongoose, relations, index et contraintes.
- [GeoJSON et recherche géospatiale](docs/GEOJSON.md) : format des points, index `2dsphere`, `$geoNear` et calcul des distances.
- [Diagrammes UML](docs/UML.md) : diagramme de classes et diagramme des cas d'utilisation (Mermaid).
- [Déploiement](docs/DEPLOYMENT.md) : MongoDB Atlas, backend, frontend, variables d'environnement et checklist.

---

## Sécurité

Mesures en place :

- mots de passe hachés avec bcrypt ;
- mot de passe exclu des réponses (`select: false` sur le modèle) ;
- JWT signé avec `JWT_KEY`, expiration à 1 jour ;
- middleware d'authentification et middleware de rôle sur les routes sensibles ;
- vérification de propriété pour les sites, interventions et statistiques ;
- message de connexion générique pour éviter de révéler si un email existe ;
- validation Joi des entrées ;
- CORS limité aux origines de `FRONTEND_URL` ;
- index unique partiel empêchant deux missions actives pour un technicien ;
- gestion JSON des routes inconnues et des erreurs non gérées.

Points à renforcer avant une mise en production publique :

- ajouter un limiteur de tentatives sur `/api/auth/login` ;
- ajouter `helmet` et une politique de sécurité HTTP ;
- prévoir la rotation des secrets et des tokens ;
- ajouter un parcours de réinitialisation de mot de passe ;
- servir l'application en HTTPS (nécessaire pour la géolocalisation du navigateur).

---

## Limites connues

- L'inscription est ouverte à tous : il n'existe ni vérification d'email ni validation manuelle des comptes techniciens.
- Les clients ne peuvent pas ajouter de notes ; seuls les techniciens assignés le peuvent.
- Il n'y a pas d'annulation, de réouverture ni de réaffectation d'intervention.
- Il n'y a pas de pagination sur les listes.
- Les statistiques utilisent la date de création, pas la date de clôture.
- Le frontend n'a pas de tests unitaires automatisés.
- Le dossier racine `src/` est un ancien backend conservé pour historique ; il ne doit pas être utilisé.

---

## Dépannage

### `MongoDB connection error`

- Vérifiez que MongoDB est démarré.
- Vérifiez `MONGO_URI`.
- Avec Atlas, autorisez votre adresse IP dans *Network Access*.

### `MONGO_URI and JWT_KEY must be defined`

Le backend lit le `.env` à la racine. Vérifiez que le fichier existe et contient les deux variables.

### Erreur CORS dans le navigateur

- Vérifiez `FRONTEND_URL` dans le `.env` racine.
- L'origine doit correspondre exactement, sans slash final.
- Si Vite utilise un autre port, ajoutez-le ou mettez à jour la variable.

### Le frontend appelle la mauvaise API

Vérifiez `Front-end/.env` :

```env
VITE_API_URL=http://localhost:4090/api
```

Redémarrez Vite après modification.

### La carte est vide

- Vérifiez la connexion Internet (tuiles OpenStreetMap).
- Vérifiez que les coordonnées sont au format `[longitude, latitude]`.
- Ouvrez la console du navigateur pour les erreurs Leaflet.

### La géolocalisation ne fonctionne pas

Le navigateur exige généralement HTTPS (ou `localhost`) et l'autorisation de l'utilisateur.

### `Cannot find module`

Relancez l'installation dans le bon dossier :

```bash
cd Back-end && npm install
cd ../Front-end && npm install
```
