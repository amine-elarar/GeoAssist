const mongoose = require('mongoose');
const Roles = require('../constances/roles.js');

const user_schema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: true,
            select: false
        },
        role: {
            type: String,
            enum: [Roles.Client, Roles.Technicien],
            required: true
        },
        disponible: {
            type: Boolean,
            default: false
        },
        localisation: {
            type: {
                type: String,
                enum: ['Point']
            },
            coordinates: {
                type: [Number],
                default: undefined
            }
        },
        positionUpdatedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

user_schema.index({ localisation: '2dsphere' }, { sparse: true });

const user_model = mongoose.model('User', user_schema);
module.exports = user_model;
