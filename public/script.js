let idModification = null;

const element = id => document.getElementById(id);

async function requete(url, options) {
    const reponse = await fetch(url, options);
    const data = await reponse.json();

    if (!reponse.ok) {
        throw new Error(data.erreur || "Une erreur est survenue");
    }

    return data;
}

async function chargerTableau() {
    const data = await requete("/api/tableau-de-bord");

    element("totalSouhaits").textContent = data.totalSouhaits;

    element("totalDons").textContent =
        data.quantiteCollectee + " / " + data.totalSouhaits;
}

async function chargerProduits() {
    const produits = await requete("/api/besoins/produits");
    const liste = element("listeProduits");

    liste.replaceChildren();

    produits.forEach(produit => {
        const li = document.createElement("li");
        li.textContent = produit.produit + " : " +
            produit.total + " demandes";
        liste.appendChild(li);
    });
}

async function chargerCategories() {
    const categories = await requete("/api/besoins/categories");

    const liste = element("listeCategories");
    const select = element("categorie");
    const filtre = element("filtreCategorie");

    liste.replaceChildren();
    select.replaceChildren(new Option("Choisir une catégorie", ""));
    filtre.replaceChildren(new Option("Toutes les catégories", ""));

    categories.forEach(item => {
        const li = document.createElement("li");

        li.textContent = item.categorie + " : " +
            item.total + " demandes";

        liste.appendChild(li);

        select.add(new Option(item.categorie, item.categorie));
        filtre.add(new Option(item.categorie, item.categorie));
    });
}

async function chargerDons() {
    const categorie = element("filtreCategorie").value;

    const url = categorie
        ? "/api/dons?categorie=" + encodeURIComponent(categorie)
        : "/api/dons";

    const dons = await requete(url);
    const tableau = element("listeDons");

    tableau.replaceChildren();

    if (dons.length === 0) {
        const ligne = tableau.insertRow();
        const cellule = ligne.insertCell();
        cellule.colSpan = 6;
        cellule.textContent = "Aucun don enregistré";
        return;
    }

    dons.forEach(don => {
        const ligne = tableau.insertRow();

        const valeurs = [
            don.donneur,
            don.produit,
            don.categorie,
            don.quantite,
            new Date(don.dateReception).toLocaleDateString("fr-FR")
        ];

        valeurs.forEach(valeur => {
            ligne.insertCell().textContent = valeur;
        });

        const actions = ligne.insertCell();

        const modifier = document.createElement("button");
        modifier.textContent = "Modifier";
        modifier.className = "modifier";
        modifier.onclick = () => modifierDon(don);

        const supprimer = document.createElement("button");
        supprimer.textContent = "Supprimer";
        supprimer.className = "supprimer";
        supprimer.onclick = () => supprimerDon(don._id);

        actions.append(modifier, supprimer);
    });
}

function modifierDon(don) {
    idModification = don._id;

    element("donneur").value = don.donneur;
    element("produit").value = don.produit;
    element("categorie").value = don.categorie;
    element("quantite").value = don.quantite;

    element("titreFormulaire").textContent = "Modifier un don";
    element("boutonDon").textContent = "Enregistrer la modification";
    element("annuler").hidden = false;

    element("formDon").scrollIntoView({ behavior: "smooth" });
}

function reinitialiserFormulaire() {
    idModification = null;

    element("formDon").reset();
    element("titreFormulaire").textContent = "🎁 Enregistrer un don";
    element("boutonDon").textContent = "Enregistrer le don";
    element("annuler").hidden = true;
}

function afficherMessage(message, erreur = false) {
    element("message").textContent = message;
    element("message").style.color = erreur ? "red" : "green";
}

element("formDon").addEventListener("submit", async event => {
    event.preventDefault();

    const don = {
        donneur: element("donneur").value.trim(),
        produit: element("produit").value.trim(),
        categorie: element("categorie").value,
        quantite: Number(element("quantite").value)
    };

    const modification = idModification !== null;

    const url = modification
        ? "/api/dons/" + idModification
        : "/api/dons";

    try {
        await requete(url, {
            method: modification ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(don)
        });

        reinitialiserFormulaire();

        await Promise.all([
            chargerTableau(),
            chargerDons()
        ]);

        afficherMessage(
            modification ? "Don modifié avec succès !" :
            "Don enregistré avec succès !"
        );
    } catch (erreur) {
        afficherMessage(erreur.message, true);
    }
});

async function supprimerDon(id) {
    if (!confirm("Voulez-vous vraiment supprimer ce don ?")) {
        return;
    }

    try {
        await requete("/api/dons/" + id, {
            method: "DELETE"
        });

        if (idModification === id) {
            reinitialiserFormulaire();
        }

        await Promise.all([
            chargerTableau(),
            chargerDons()
        ]);

        afficherMessage("Don supprimé avec succès !");
    } catch (erreur) {
        afficherMessage(erreur.message, true);
    }
}

element("annuler").addEventListener(
    "click", reinitialiserFormulaire
);

element("filtreCategorie").addEventListener("change", () => {
    chargerDons().catch(erreur => afficherMessage(erreur.message, true));
});

async function initialiser() {
    await Promise.all([
        chargerTableau(),
        chargerProduits(),
        chargerCategories(),
        chargerDons()
    ]);
}

initialiser().catch(erreur => afficherMessage(erreur.message, true));