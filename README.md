# Noël Solidaire - MongoDB

**Clara Kameni Hekam**

## Présentation du projet

Application web permettant d'analyser les souhaits des enfants et de gérer la collecte de jouets pour Noël.

## Technologies utilisées

- MongoDB
- MongoDB Compass
- MongoDB Database Tools
- Node.js
- Express
- HTML, CSS et JavaScript

## Fonctionnalités

- Affichage des 1 221 souhaits issus des 407 lettres.
- Classement des produits les plus demandés.
- Classement des catégories les plus demandées.
- Affichage du nombre de jouets collectés.
- Ajout, modification et suppression des dons.
- Consultation et filtrage des dons par catégorie.
- Validation des données avec JSON Schema.

## Base de données

Nom de la base : `noel_solidaire`

Collections utilisées :

- `lettres` : contient les lettres et les souhaits des enfants.
- `dons` : contient les informations sur les dons reçus.

## Installation

### 1. Récupérer le projet

```powershell
git clone https://github.com/clara6-hub/noel-solidaire-mongodb.git
cd noel-solidaire-mongodb
npm install
```

### 2. Démarrer MongoDB

Dans un terminal Windows en administrateur :

```powershell
net start MongoDB
```

### 3. Récupérer les données

Les données initiales sont disponibles dans le dépôt fourni pendant le cours.

```powershell
git clone https://github.com/SixCamille/dataset-mongodb-liste-noel.git
```

### 4. Importer les lettres

Avec mongoimport installé et accessible dans le terminal, exécuter les commandes suivantes depuis la racine du projet :

```powershell
Get-ChildItem -Path ".\dataset-mongodb-liste-noel\lettres" -Recurse -File -Filter "*.json" | ForEach-Object {
    mongoimport --uri="mongodb://localhost:27017" --db=noel_solidaire --collection=lettres --type=json --file="$($_.FullName)"
}
```

Effectuer cet import une seule fois dans une collection vide pour éviter les doublons.

Vérifier dans MongoDB Compass que la collection lettres contient 407 documents.

### 5. Créer et valider la collection dons

- Ouvrir MongoDB Compass.
- Se connecter à mongodb://localhost:27017.
- Sélectionner la base noel_solidaire.
- Créer la collection dons.
- Ouvrir l'onglet Validation.
- Copier le contenu du fichier schema-dons.json.
- Choisir le comportement Error.
- Enregistrer la règle de validation.

## Lancement de l'application

Depuis la racine du projet, exécuter :

```powershell
node server.js
```

Accéder à l'application :

http://localhost:3000

## Organisation du projet

- `server.js` : serveur Express et communication avec MongoDB.
- `public/index.html` : interface et design de l'application.
- `public/script.js` : gestion des fonctionnalités de l'interface.
- `public/sapin.png` : image de fond.
- `schema-dons.json` : règle de validation des dons.
- `package.json` : dépendances du projet.
- `README.md` : documentation du projet.
