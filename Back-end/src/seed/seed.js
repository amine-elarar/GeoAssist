
const Secteur = require('../models/Secteur.js');
require('../config/connect_db.js');

async function seed_secteur() {

    await Secteur.deleteMany({});

    await Secteur.insertMany([
        {
            code: "KENITRA-01",
            label: "Kenitra",
            isActive: true
        },
        {
            code: "RABAT-01",
            label: "Rabat",
            isActive: true
        },
        {
            code: "MACHRAA-01",
            label: "Machraa Belksiri",
            isActive: true
        }
    ]);

    console.log("success seed secteurs");
}

seed_secteur();
