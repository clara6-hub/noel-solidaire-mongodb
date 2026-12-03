# Noël Solidaire - MongoDB
**Clara Kameni Hekam**

## Présentation du projet

Application web permettant de consulter les souhaits des enfants et de gérer la collecte de jouets pour Noël.

## Technologies utilisées

- MongoDB
- MongoDB Compass
- Node.js
- Express
- HTML, CSS et JavaScript

## Fonctionnalités

- Consultation des 407 lettres et des 1 221 souhaits.
- Classement des produits et des catégories.
- Gestion des dons : ajout, modification et suppression.
- Filtrage des dons par catégorie.
- Validation des données avec JSON Schema.

## Installation

1. Installer Node.js et MongoDB.
2. Importer les lettres dans la base `noel_solidaire`, collection `lettres`.
3. Créer la collection `dons`.
4. Appliquer la règle du fichier `schema-dons.json` dans l'onglet Validation de MongoDB Compass, avec le comportement Error.
5. Installer les dépendances avec `npm install`.

## Lancement

Démarrer MongoDB, puis exécuter :

`node server.js`

Accéder à l'application : http://localhost:3000