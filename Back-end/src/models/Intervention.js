const mongoose = require('mongoose');

const INTERVENTION_STATUSES = [
    'à prendre en charge',
    'affectée',
    'en_cours',
    'terminee'
];

const journal_entry_schema = new mongoose.Schema(
    {
        status: {
            type: String,
            enum: INTERVENTION_STATUSES,
            required: true
        },
        actor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        date: {
            type: Date,
            default: Date.now,
            required: true
        }
    },
    { _id: false }
);

const note_schema = new mongoose.Schema(
    {
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        content: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 1000
        },
        createdAt: {
            type: Date,
            default: Date.now,
            required: true
        }
    },
    { _id: true }
);

const intervention_schema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            required: true,
            trim: true
        },
        client: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        site: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Site',
            required: true
        },
        secteur: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Secteur',
            required: true
        },
        technicien: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },
        location: {
            type: {
                type: String,
                enum: ['Point'],
                required: true
            },
            coordinates: {
                type: [Number],
                required: true
            }
        },
        status: {
            type: String,
            enum: INTERVENTION_STATUSES,
            default: 'à prendre en charge'
        },
        journal: {
            type: [journal_entry_schema],
            default: []
        },
        notes: {
            type: [note_schema],
            default: []
        },
        closedAt: {
            type: Date,
            default: null
        },
        missionActive: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

intervention_schema.index({ location: '2dsphere' });

intervention_schema.index({ client: 1, createdAt: -1 });

intervention_schema.index({ technicien: 1, status: 1 });
intervention_schema.index(
    { technicien: 1 },
    { unique: true, partialFilterExpression: { missionActive: true } }
);

const Intervention = mongoose.model('Intervention', intervention_schema);

module.exports = Intervention;
module.exports.INTERVENTION_STATUSES = INTERVENTION_STATUSES;
