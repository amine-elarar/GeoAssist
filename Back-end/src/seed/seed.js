const bcrypt = require('bcrypt');
const mongoose = require('mongoose');

const connect_db = require('../config/connect_db.js');
const User = require('../models/User.js');
const Secteur = require('../models/Secteur.js');
const Site = require('../models/Site.js');
const Intervention = require('../models/Intervention.js');
const Roles = require('../constances/roles.js');

const DEMO_PASSWORD = 'Password123!';

const find_or_create_user = async (user_data) => {
    const existing_user = await User.findOne({ email: user_data.email });
    if (existing_user) {
        return existing_user;
    }

    const password_hash = await bcrypt.hash(DEMO_PASSWORD, 10);
    return User.create({ ...user_data, password: password_hash });
};

const find_or_create_secteur = async (secteur_data) => {
    const existing_secteur = await Secteur.findOne({ code: secteur_data.code });
    if (existing_secteur) {
        return existing_secteur;
    }

    return Secteur.create(secteur_data);
};

const find_or_create_site = async (site_data) => {
    const existing_site = await Site.findOne({
        name: site_data.name,
        client: site_data.client
    });
    if (existing_site) {
        return existing_site;
    }

    return Site.create(site_data);
};

const find_or_create_intervention = async (intervention_data) => {
    const existing_intervention = await Intervention.findOne({
        title: intervention_data.title,
        client: intervention_data.client,
        site: intervention_data.site
    });
    if (existing_intervention) {
        return existing_intervention;
    }

    return Intervention.create(intervention_data);
};

const seed = async () => {
    await connect_db();

    const kenitra = await find_or_create_secteur({
        code: 'KENITRA-01',
        label: 'Kenitra',
        isActive: true
    });

    const rabat = await find_or_create_secteur({
        code: 'RABAT-01',
        label: 'Rabat',
        isActive: true
    });

    const machraa = await find_or_create_secteur({
        code: 'MACHRAA-01',
        label: 'Machraa Belksiri',
        isActive: true
    });

    const sale = await find_or_create_secteur({
        code: 'SALE-01',
        label: 'Salé',
        isActive: true
    });

    await find_or_create_secteur({
        code: 'KHEMISSET-01',
        label: 'Khemisset',
        isActive: false
    });

    const client_1 = await find_or_create_user({
        name: 'Client Kenitra',
        email: 'client@geoassist.ma',
        role: Roles.Client
    });

    const client_2 = await find_or_create_user({
        name: 'Client Rabat',
        email: 'client2@geoassist.ma',
        role: Roles.Client
    });

    const technicien_1 = await find_or_create_user({
        name: 'Technicien Kenitra',
        email: 'technicien@geoassist.ma',
        role: Roles.Technicien,
        disponible: true,
        localisation: {
            type: 'Point',
            coordinates: [-6.5802, 34.261]
        },
        positionUpdatedAt: new Date()
    });

    const technicien_2 = await find_or_create_user({
        name: 'Technicien Rabat',
        email: 'technicien2@geoassist.ma',
        role: Roles.Technicien,
        disponible: true,
        localisation: {
            type: 'Point',
            coordinates: [-6.8498, 34.0209]
        },
        positionUpdatedAt: new Date()
    });

    const site_kenitra = await find_or_create_site({
        name: 'Agence Kenitra Centre',
        address: 'Avenue Mohammed V, Kenitra',
        client: client_1._id,
        secteur: kenitra._id,
        localisation: {
            type: 'Point',
            coordinates: [-6.5802, 34.261]
        }
    });

    const site_rabat = await find_or_create_site({
        name: 'Dépôt Rabat Agdal',
        address: 'Avenue Fal Ould Oumeir, Rabat',
        client: client_1._id,
        secteur: rabat._id,
        localisation: {
            type: 'Point',
            coordinates: [-6.8498, 34.0209]
        }
    });

    const site_machraa = await find_or_create_site({
        name: 'Bureau Machraa',
        address: 'Route principale, Machraa Belksiri',
        client: client_2._id,
        secteur: machraa._id,
        localisation: {
            type: 'Point',
            coordinates: [-6.35, 34.56]
        }
    });

    const site_sale = await find_or_create_site({
        name: 'Point de vente Salé',
        address: 'Avenue Hassan II, Salé',
        client: client_2._id,
        secteur: sale._id,
        localisation: {
            type: 'Point',
            coordinates: [-6.816, 34.053]
        }
    });

    const now = new Date();

    await find_or_create_intervention({
        title: "Fuite d'eau au rez-de-chaussée",
        description: "Une fuite d'eau a été signalée près de l'accueil.",
        client: client_1._id,
        site: site_kenitra._id,
        secteur: kenitra._id,
        location: site_kenitra.localisation,
        status: 'à prendre en charge',
        journal: [
            {
                status: 'à prendre en charge',
                actor: client_1._id,
                date: now
            }
        ]
    });

    await find_or_create_intervention({
        title: 'Maintenance climatisation',
        description: 'La climatisation du premier étage ne refroidit plus.',
        client: client_1._id,
        site: site_rabat._id,
        secteur: rabat._id,
        location: site_rabat.localisation,
        status: 'à prendre en charge',
        journal: [
            {
                status: 'à prendre en charge',
                actor: client_1._id,
                date: now
            }
        ]
    });

    await find_or_create_intervention({
        title: 'Remplacement tableau électrique',
        description: 'Le tableau électrique doit être remplacé.',
        client: client_2._id,
        site: site_machraa._id,
        secteur: machraa._id,
        location: site_machraa.localisation,
        status: 'à prendre en charge',
        journal: [
            {
                status: 'à prendre en charge',
                actor: client_2._id,
                date: now
            }
        ]
    });

    await find_or_create_intervention({
        title: 'Réparation de porte',
        description: 'La porte arrière ne ferme plus correctement.',
        client: client_2._id,
        site: site_sale._id,
        secteur: sale._id,
        location: site_sale.localisation,
        status: 'à prendre en charge',
        journal: [
            {
                status: 'à prendre en charge',
                actor: client_2._id,
                date: now
            }
        ]
    });

    const closed_at = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
    const closed_created_at = new Date(closed_at.getTime() - 3 * 60 * 60 * 1000);

    await find_or_create_intervention({
        title: 'Contrôle annuel',
        description: 'Contrôle annuel des installations du site.',
        client: client_1._id,
        site: site_kenitra._id,
        secteur: kenitra._id,
        technicien: technicien_1._id,
        location: site_kenitra.localisation,
        status: 'terminee',
        closedAt: closed_at,
        createdAt: closed_created_at,
        journal: [
            {
                status: 'à prendre en charge',
                actor: client_1._id,
                date: closed_created_at
            },
            {
                status: 'affectée',
                actor: technicien_1._id,
                date: new Date(closed_at.getTime() - 2 * 60 * 60 * 1000)
            },
            {
                status: 'en_cours',
                actor: technicien_1._id,
                date: new Date(closed_at.getTime() - 60 * 60 * 1000)
            },
            {
                status: 'terminee',
                actor: technicien_1._id,
                date: closed_at
            }
        ],
        notes: [
            {
                author: technicien_1._id,
                content: 'Installations vérifiées, aucun problème détecté.',
                createdAt: closed_at
            }
        ]
    });

    await find_or_create_intervention({
        title: 'Entretien groupe électrogène',
        description: 'Entretien périodique du groupe électrogène.',
        client: client_2._id,
        site: site_machraa._id,
        secteur: machraa._id,
        technicien: technicien_2._id,
        location: site_machraa.localisation,
        status: 'en_cours',
        missionActive: true,
        createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
        journal: [
            {
                status: 'à prendre en charge',
                actor: client_2._id,
                date: new Date(now.getTime() - 2 * 60 * 60 * 1000)
            },
            {
                status: 'affectée',
                actor: technicien_2._id,
                date: new Date(now.getTime() - 60 * 60 * 1000)
            },
            {
                status: 'en_cours',
                actor: technicien_2._id,
                date: now
            }
        ],
        notes: [
            {
                author: technicien_2._id,
                content: 'Intervention démarrée, contrôle en cours.',
                createdAt: now
            }
        ]
    });

    console.log('Seed terminé sans suppression de données.');
    console.log('Comptes de démonstration (mot de passe : Password123!) :');
    console.log('- client@geoassist.ma');
    console.log('- client2@geoassist.ma');
    console.log('- technicien@geoassist.ma');
    console.log('- technicien2@geoassist.ma');

    await mongoose.disconnect();
};

seed().catch(async (error) => {
    console.error('Seed error:', error);
    await mongoose.disconnect();
    process.exitCode = 1;
});
