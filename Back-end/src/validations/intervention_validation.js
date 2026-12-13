const Joi = require('joi');
const { INTERVENTION_STATUSES } = require('../models/Intervention.js');
const validate_body = require('./validate_body.js');

const create_intervention_schema = Joi.object({
    title: Joi.string().trim().required(),
    description: Joi.string().trim().required(),
    site: Joi.string().hex().length(24).required()
}).required();

const status_schema = Joi.object({
    status: Joi.string()
        .valid(...INTERVENTION_STATUSES)
        .required()
}).required();

const note_schema = Joi.object({
    content: Joi.string().trim().min(1).max(1000).required()
}).required();

const validate_create_intervention = validate_body(create_intervention_schema);
const validate_status_update = validate_body(status_schema);
const validate_note = validate_body(note_schema);

module.exports = {
    validate_create_intervention,
    validate_status_update,
    validate_note
};
