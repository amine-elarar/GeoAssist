const Secteur = require('../models/Secteur');

const get_secteurs = async (req, res) => {
    try {
        const filter = {};
        if (req.query.isActive !== undefined) {
            filter.isActive = req.query.isActive === 'true';
        }

        const secteurs = await Secteur.find(filter).sort({ label: 1 });
        return res.status(200).json({ success: true, secteurs });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { get_secteurs };
