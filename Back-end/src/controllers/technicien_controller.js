const User = require('../models/User');

const update_position = async (req, res) => {
    try {
        const { type, coordinates } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            {
                localisation: { type, coordinates },
                positionUpdatedAt: new Date()
            },
            { returnDocument: 'after' }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ success: false, message: 'Technicien not found' });
        }

        return res.status(200).json({ success: true, user });
    } catch (error) {
        console.error('Update Position Error:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const update_disponibilite = async (req, res) => {
    try {
        const { disponible } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { disponible },
            { returnDocument: 'after' }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ success: false, message: 'Technicien not found' });
        }

        return res.status(200).json({ success: true, user });
    } catch (error) {
        console.error('Update Disponibilite Error:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { update_position, update_disponibilite };
