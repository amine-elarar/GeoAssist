
const mongoose = require('mongoose');

const site_schema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    address: {
        type: String,
        required: true,
        trim: true
    },
    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    secteur: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Secteur',
        required: true
    },
    localisation: {
        type: {
            type: String,
            enum: ['Point'],
            required: true
        },
        coordinates: {
            type: [Number],
            required: true
        }
    }
}, { timestamps: true });

site_schema.index({ localisation: '2dsphere' });
site_schema.index({ client: 1, createdAt: -1 });

const Site = mongoose.model('Site', site_schema);

module.exports = Site;
