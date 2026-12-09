
const Secteur = require('../models/secteur_model.js');

const get_secteurs = async (request, response) => {
    try {
        const secteurs = await Secteur.find({ isActive: true });

        return response.status(200).json({
            success: true,
            secteurs
        });

    } catch (error)
    {
        return response.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

module.exports = { get_secteurs };
