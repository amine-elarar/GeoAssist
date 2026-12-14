const mongoose = require('mongoose');
const Intervention = require('../models/Intervention');
const { INTERVENTION_STATUSES } = Intervention;
const Site = require('../models/Site');
const Secteur = require('../models/Secteur');
const User = require('../models/User');
const Roles = require('../constances/roles');

const ALLOWED_TRANSITIONS = {
    affectée: 'en_cours',
    en_cours: 'terminee'
};

const SUMMARY_POPULATE = [
    { path: 'site', select: 'name address localisation' },
    { path: 'secteur', select: 'code label isActive' },
    { path: 'client', select: 'name email' },
    { path: 'technicien', select: 'name email' }
];

const DETAIL_POPULATE = [
    ...SUMMARY_POPULATE,
    { path: 'journal.actor', select: 'name role' },
    { path: 'notes.author', select: 'name role' }
];

const parse_radius_km = (value) => {
    const radius = Number(value);
    if (Number.isNaN(radius) || radius < 0.1 || radius > 50) {
        return null;
    }
    return radius;
};
//Radians 
const calculate_distance_km = ([lng1, lat1], [lng2, lat2]) => {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =  Math.sin(dLat / 2) ** 2 +  Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const create_intervention = async (req, res) => {
    try {
        const { title, description, site: siteId } = req.body;

        const foundSite = await Site.findById(siteId);
        if (!foundSite) {
            return res.status(404).json({ success: false, message: 'Site not found' });
        }

        if (foundSite.client.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        const foundSecteur = await Secteur.findById(foundSite.secteur);
        if (!foundSecteur) {
            return res.status(404).json({ success: false, message: 'Secteur not found' });
        }

        if (!foundSecteur.isActive) {
            return res.status(400).json({ success: false, message: 'Secteur is not active' });
        }

        const intervention = await Intervention.create({
            title,
            description,
            client: req.user.id,
            site: foundSite._id,
            secteur: foundSite.secteur,
            location: {
                type: foundSite.localisation.type,
                coordinates: [...foundSite.localisation.coordinates]
            },
            status: 'à prendre en charge',
            journal: [{ status: 'à prendre en charge', actor: req.user.id, date: new Date() }]
        });

        await intervention.populate([
            { path: 'site', select: 'name address localisation' },
            { path: 'secteur', select: 'code label isActive' }
        ]);

        return res.status(201).json({ success: true, intervention });
    } catch (error) {
        console.error('Create Intervention Error:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const get_interventions = async (req, res) => {
    try {
        const filter = {};

        if (req.user.role === Roles.Client) {
            filter.client = req.user.id;
        } else if (req.user.role === Roles.Technicien) {
            filter.technicien = req.user.id;
        } else {
            return res.status(403).json({ success: false, message: "You don't have permission" });
        }

        if (req.query.status) {
            if (!INTERVENTION_STATUSES.includes(req.query.status)) {
                return res.status(400).json({ success: false, message: 'Invalid status filter' });
            }
            filter.status = req.query.status;
        }

        if (req.query.secteur) {
            if (!mongoose.isValidObjectId(req.query.secteur)) {
                return res.status(400).json({ success: false, message: 'Invalid secteur filter' });
            }
            filter.secteur = req.query.secteur;
        }

        const interventions = await Intervention.find(filter)
            .populate(SUMMARY_POPULATE)
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, interventions });
    } catch (error) {

        
        console.error('Get Interventions Error:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const get_nearby_interventions = async (req, res) => {
    try {
        const radiusKm = parse_radius_km(req.query.radius ?? req.query.rayon ?? '10');
        if (radiusKm === null) {
            return res.status(400).json({
                success: false,
                message: 'Search radius must be between 0.1 and 50 km'
            });
        }

        const technician = await User.findById(req.user.id);
        if (!technician) {
            return res.status(404).json({ success: false, message: 'Technicien not found' });
        }

        const coordinates = technician.localisation?.coordinates;
        if (!Array.isArray(coordinates) || coordinates.length !== 2) {
            return res.status(400).json({
                success: false,
                message: 'Technician must have a valid location'
            });
        }

        const interventions = await Intervention.aggregate([
            {
                $geoNear: {
                    near: { type: 'Point', coordinates },
                    distanceField: 'distanceMeters',
                    maxDistance: radiusKm * 1000,
                    spherical: true,
                    query: { status: 'à prendre en charge' }
                }
            },
            { $sort: { distanceMeters: 1 } },
            { $limit: 5 },
            {
                $lookup: {
                    from: 'secteurs',
                    localField: 'secteur',
                    foreignField: '_id',
                    as: 'secteur'
                }
            },
            { $unwind: { path: '$secteur', preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 1,
                    title: 1,
                    description: 1,
                    status: 1,
                    location: 1,
                    createdAt: 1,
                    secteur: {
                        _id: '$secteur._id',
                        code: '$secteur.code',
                        label: '$secteur.label'
                    },
                    distanceKm: { $round: [{ $divide: ['$distanceMeters', 1000] }, 2] }
                }
            }
        ]);

        return res.status(200).json({ success: true, interventions });
    } catch (error) {
        console.error('Get Nearby Interventions Error:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const get_intervention_by_id = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid intervention ID' });
        }

        const intervention = await Intervention.findById(id).populate(DETAIL_POPULATE);
        if (!intervention) {
            return res.status(404).json({ success: false, message: 'Intervention not found' });
        }

        const isOwner = intervention.client?._id.toString() === req.user.id;
        const isAssigned = intervention.technicien?._id.toString() === req.user.id;
        if (!isOwner && !isAssigned) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        return res.status(200).json({ success: true, intervention });
    } catch (error) {
        console.error('Get Intervention Error:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const accept_intervention = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid intervention ID' });
        }

        const technician = await User.findById(req.user.id);
        if (!technician) {
            return res.status(404).json({ success: false, message: 'Technicien not found' });
        }
        if (!technician.disponible) {
            return res.status(400).json({ success: false, message: 'Technician must be available' });
        }

        const coords = technician.localisation?.coordinates;
        if (!Array.isArray(coords) || coords.length !== 2) {
            return res.status(400).json({ success: false, message: 'Technician must have a valid location' });
        }

        const hasActiveMission = await Intervention.exists({
            technicien: req.user.id,
            status: { $in: ['affectée', 'en_cours'] }
        });
        if (hasActiveMission) {
            return res.status(409).json({ success: false, message: 'Technician already has an active mission' });
        }

        const existing = await Intervention.findById(id);
        if (!existing) {
            return res.status(404).json({ success: false, message: 'Intervention not found' });
        }
        if (existing.status !== 'à prendre en charge') {
            return res.status(409).json({ success: false, message: 'Intervention is no longer available' });
        }

        const maxRadiusKm = parse_radius_km(req.body?.radius ?? req.query?.radius ?? '10');
        if (maxRadiusKm === null) {
            return res.status(400).json({
                success: false,
                message: 'Search radius must be between 0.1 and 50 km'
            });
        }

        if (calculate_distance_km(coords, existing.location.coordinates) > maxRadiusKm) {
            return res.status(400).json({
                success: false,
                message: 'Intervention is outside the allowed radius'
            });
        }

        const updated = await Intervention.findOneAndUpdate(
            { _id: id, status: 'à prendre en charge', technicien: null },
            {
                $set: {
                    technicien: req.user.id,
                    status: 'affectée',
                    missionActive: true
                },
                $push: {
                    journal: { status: 'affectée', actor: req.user.id, date: new Date() }
                }
            },
            { returnDocument: 'after' }
        ).populate(SUMMARY_POPULATE);

        if (!updated) {
            return res.status(409).json({
                success: false,
                message: 'Intervention has already been accepted by another technician'
            });
        }

        return res.status(200).json({ success: true, intervention: updated });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ success: false, message: 'Technician already has an active mission' });
        }
        console.error('Accept Intervention Error:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const update_intervention_status = async (req, res) => {
    try {
        const { id } = req.params;
        const { status: nextStatus } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid intervention ID' });
        }

        const intervention = await Intervention.findById(id);
        if (!intervention) {
            return res.status(404).json({ success: false, message: 'Intervention not found' });
        }

        if (!intervention.technicien || intervention.technicien.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Only the assigned technician can update this intervention'
            });
        }

        if (ALLOWED_TRANSITIONS[intervention.status] !== nextStatus) {
            return res.status(409).json({
                success: false,
                message: `Invalid status transition from ${intervention.status} to ${nextStatus}`
            });
        }

        const now = new Date();
        const setFields = { status: nextStatus };
        if (nextStatus === 'terminee') {
            setFields.closedAt = now;
            setFields.missionActive = false;
        }

        const updated = await Intervention.findOneAndUpdate(
            { _id: id, status: intervention.status, technicien: req.user.id },
            {
                $set: setFields,
                $push: { journal: { status: nextStatus, actor: req.user.id, date: now } }
            },
            { returnDocument: 'after' }
        ).populate(DETAIL_POPULATE);

        if (!updated) {
            return res.status(409).json({ success: false, message: 'Invalid status transition' });
        }

        return res.status(200).json({ success: true, intervention: updated });
    } catch (error) {
        console.error('Update Intervention Status Error:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const add_intervention_note = async (req, res) => {
    try {
        const { id } = req.params;
        const { content } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid intervention ID' });
        }

        const intervention = await Intervention.findById(id);
        if (!intervention) {
            return res.status(404).json({ success: false, message: 'Intervention not found' });
        }

        const isClientOwner =
            req.user.role === Roles.Client &&
            intervention.client?.toString() === req.user.id;
        const isAssignedTechnician =
            req.user.role === Roles.Technicien &&
            intervention.technicien?.toString() === req.user.id;

        if (!isClientOwner && !isAssignedTechnician) {
            return res.status(403).json({
                success: false,
                message: 'Only the owning client or assigned technician can add notes'
            });
        }

        if (intervention.status === 'terminee') {
            return res.status(409).json({
                success: false,
                message: 'Cannot add notes after intervention closure'
            });
        }

        const ownerFilter = isClientOwner
            ? { client: req.user.id }
            : { technicien: req.user.id };

        const updated = await Intervention.findOneAndUpdate(
            { _id: id, ...ownerFilter, status: { $ne: 'terminee' } },
            { $push: { notes: { author: req.user.id, content, createdAt: new Date() } } },
            { returnDocument: 'after' }
        ).populate(DETAIL_POPULATE);

        if (!updated) {
            return res.status(409).json({
                success: false,
                message: 'Cannot add notes after intervention closure'
            });
        }

        return res.status(201).json({ success: true, intervention: updated });
    } catch (error) {
        console.error('Add Intervention Note Error:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = {
    create_intervention,
    get_interventions,
    get_nearby_interventions,
    get_intervention_by_id,
    accept_intervention,
    update_intervention_status,
    add_intervention_note
};
