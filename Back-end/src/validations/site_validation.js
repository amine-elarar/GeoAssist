const Joi = require('joi');
const validate_body = require('./validate_body.js');

const localisation_schema = Joi.object({
    type: Joi.string().valid('Point').required(),
    coordinates: Joi.array()
        .ordered(
            Joi.number().min(-180).max(180).required(),
            Joi.number().min(-90).max(90).required()
        )
        .length(2)
        .required()
});

const site_schema = Joi.object({
    name: Joi.string().trim().required(),
    address: Joi.string().trim().required(),
    secteur: Joi.string().hex().length(24).required(),
    localisation: localisation_schema.required()
}).required();

const site_update_schema = Joi.object({
    name: Joi.string().trim(),
    address: Joi.string().trim(),
    secteur: Joi.string().hex().length(24),
    localisation: localisation_schema
})
    .min(1)
    .required();

const validate_site = validate_body(site_schema);
const validate_site_update = validate_body(site_update_schema);

module.exports = { validate_site, validate_site_update };
