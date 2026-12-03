const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");
const path = require("path");

const app = express();
const client = new MongoClient("mongodb://localhost:27017");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

async function demarrer() {
    await client.connect();

    const db = client.db("noel_solidaire");
    const lettres = db.collection("lettres");
    const dons = db.collection("dons");

    console.log("MongoDB connecté");

    app.get("/api/test", (req, res) => {
        res.json({ message: "Serveur disponible" });
    });

    app.get("/api/lettres/nombre", async (req, res) => {
        const nombre = await lettres.countDocuments();
        res.json({ nombre });
    });

    app.get("/api/tableau-de-bord", async (req, res) => {
        const souhaits = await lettres.aggregate([
            { $unwind: "$souhaits" },
            { $count: "totalSouhaits" }
        ]).toArray();

        const collecte = await dons.aggregate([
            {
                $group: {
                    _id: null,
                    total: { $sum: "$quantite" }
                }
            }
        ]).toArray();

        const totalDons = collecte[0]?.total ?? 0;

        res.json({
            totalSouhaits: souhaits[0]?.totalSouhaits ?? 0,
            quantiteCollectee: totalDons,
            totalDons: totalDons
        });
    });

    app.get("/api/besoins/produits", async (req, res) => {
        const resultats = await lettres.aggregate([
            { $unwind: "$souhaits" },
            {
                $group: {
                    _id: {
                        $ifNull: [
                            "$souhaits.produit",
                            "$souhaits.nom",
                            "$souhaits.libelle",
                            "$souhaits.titre"
                        ]
                    },
                    total: { $sum: 1 }
                }
            },
            { $match: { _id: { $ne: null } } },
            { $sort: { total: -1, _id: 1 } },
            { $limit: 10 },
            {
                $project: {
                    _id: 0,
                    produit: "$_id",
                    total: 1
                }
            }
        ]).toArray();

        res.json(resultats);
    });

    app.get("/api/besoins/categories", async (req, res) => {
        const resultats = await lettres.aggregate([
            { $unwind: "$souhaits" },
            {
                $group: {
                    _id: "$souhaits.categorie",
                    total: { $sum: 1 }
                }
            },
            { $sort: { total: -1, _id: 1 } },
            {
                $project: {
                    _id: 0,
                    categorie: "$_id",
                    total: 1
                }
            }
        ]).toArray();

        res.json(resultats);
    });

    app.get("/api/dons", async (req, res) => {
        const filtre = {};

        if (req.query.categorie) {
            filtre.categorie = req.query.categorie;
        }

        const resultats = await dons.find(filtre)
            .sort({ dateReception: -1 })
            .toArray();

        res.json(resultats);
    });

    app.post("/api/dons", async (req, res) => {
        try {
            const { donneur, produit, categorie, quantite } = req.body;
            const nombre = Number(quantite);

            if (
                !donneur?.trim() ||
                !produit?.trim() ||
                !categorie?.trim() ||
                !Number.isInteger(nombre) ||
                nombre < 1
            ) {
                return res.status(400).json({
                    message: "Données invalides"
                });
            }

            const don = {
                donneur: donneur.trim(),
                produit: produit.trim(),
                categorie: categorie.trim(),
                quantite: nombre,
                dateReception: new Date()
            };

            const resultat = await dons.insertOne(don);

            res.status(201).json({
                message: "Don enregistré",
                id: resultat.insertedId
            });
        } catch (erreur) {
            res.status(400).json({
                message: "Erreur lors de l'enregistrement"
            });
        }
    });

    app.put("/api/dons/:id", async (req, res) => {
        try {
            const { donneur, produit, categorie, quantite } = req.body;
            const nombre = Number(quantite);

            if (
                !ObjectId.isValid(req.params.id) ||
                !donneur?.trim() ||
                !produit?.trim() ||
                !categorie?.trim() ||
                !Number.isInteger(nombre) ||
                nombre < 1
            ) {
                return res.status(400).json({
                    message: "Données invalides"
                });
            }

            const resultat = await dons.updateOne(
                { _id: new ObjectId(req.params.id) },
                {
                    $set: {
                        donneur: donneur.trim(),
                        produit: produit.trim(),
                        categorie: categorie.trim(),
                        quantite: nombre
                    }
                }
            );

            if (resultat.matchedCount === 0) {
                return res.status(404).json({
                    message: "Don introuvable"
                });
            }

            res.json({ message: "Don modifié" });
        } catch (erreur) {
            res.status(400).json({
                message: "Erreur lors de la modification"
            });
        }
    });

    app.delete("/api/dons/:id", async (req, res) => {
        try {
            if (!ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    message: "Identifiant invalide"
                });
            }

            const resultat = await dons.deleteOne({
                _id: new ObjectId(req.params.id)
            });

            if (resultat.deletedCount === 0) {
                return res.status(404).json({
                    message: "Don introuvable"
                });
            }

            res.json({ message: "Don supprimé" });
        } catch (erreur) {
            res.status(400).json({
                message: "Erreur lors de la suppression"
            });
        }
    });

    app.listen(3000, () => {
        console.log("Serveur : http://localhost:3000");
    });
}

demarrer().catch(console.error);