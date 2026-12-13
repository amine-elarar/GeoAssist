const Joi = require('joi');
const validate_body = require('./validate_body.js');

const position_schema = Joi.object({
    type: Joi.string().valid('Point').required(),
    coordinates: Joi.array()
        .ordered(
            Joi.number().min(-180).max(180).required(),
            Joi.number().min(-90).max(90).required()
        )
        .length(2)
        .required()
}).required();

const disponibilite_schema = Joi.object({
    disponible: Joi.boolean().required()
}).required();

const validate_position = validate_body(position_schema);
const validate_disponibilite = validate_body(disponibilite_schema);

module.exports = { validate_position, validate_disponibilite };
