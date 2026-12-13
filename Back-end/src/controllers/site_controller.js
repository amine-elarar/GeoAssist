const mongoose = require('mongoose');
const Site = require('../models/Site');
const Secteur = require('../models/Secteur');
const Intervention = require('../models/Intervention');

const check_active_secteur = async (secteurId) => {
    const found = await Secteur.findById(secteurId);
    if (!found) {
        return { status: 404, message: 'Secteur not found' };
    }
    if (!found.isActive) {
        return { status: 400, message: 'Secteur is not active' };
    }
    return null;
};

const create_site = async (req, res) => {
    try {
        const { name, address, secteur, localisation } = req.body;

        const secteurError = await check_active_secteur(secteur);
        if (secteurError) {
            return res.status(secteurError.status).json({
                success: false,
                message: secteurError.message
            });
        }

        const site = await Site.create({
            name,
            address,
            client: req.user.id,
            secteur,
            localisation
        });

        return res.status(201).json({ success: true, site });
    } catch (error) {
        console.error('Create Site Error:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const get_sites = async (req, res) => {
    try {
        const sites = await Site.find({ client: req.user.id })
            .populate('secteur')
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, sites });
    } catch (error) {
        console.error('Get Sites Error:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const update_site = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, address, secteur, localisation } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid site ID' });
        }

        const site = await Site.findById(id);
        if (!site) {
            return res.status(404).json({ success: false, message: 'Site not found' });
        }

        if (site.client.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        const hasIntervention = await Intervention.exists({ site: site._id });
        const isSecteurChanged = secteur !== undefined && secteur !== site.secteur.toString();
        const isLocationChanged =
            localisation !== undefined &&
            (localisation.coordinates[0] !== site.localisation.coordinates[0] ||
                localisation.coordinates[1] !== site.localisation.coordinates[1]);

        if (hasIntervention && (isSecteurChanged || isLocationChanged)) {
            return res.status(409).json({
                success: false,
                message: 'Location and sector cannot be modified after an intervention has been created for this site'
            });
        }

        if (isSecteurChanged) {
            const secteurError = await check_active_secteur(secteur);
            if (secteurError) {
                return res.status(secteurError.status).json({
                    success: false,
                    message: secteurError.message
                });
            }
            site.secteur = secteur;
        }

        if (isLocationChanged) site.localisation = localisation;
        if (name !== undefined) site.name = name;
        if (address !== undefined) site.address = address;

        await site.save();
        await site.populate('secteur');

        return res.status(200).json({ success: true, site });
    } catch (error) {
        console.error('Update Site Error:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { create_site, get_sites, update_site };
