
const Site = require('../models/Site.js');

const create_site = async (request, response) => {
    try {
        const { name, address, secteur, localisation } = request.body;

        const site = await Site.create({
            name,
            address,
            client: request.user.id,
            secteur,
            localisation
        });

        return response.status(201).json({
            success: true,
            site
        });

    } catch (error) {
        console.error('Create Site Error:', error);
        return response.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

module.exports = { create_site };
