const Joi = require('joi');

const site_schema = Joi.object({
    name: Joi.string().trim().required(),
    address: Joi.string().trim().required(),
    secteur: Joi.string().hex().length(24).required(),
    localisation: Joi.object({
        type: Joi.string().valid('Point').required(),
        coordinates: Joi.array().items(Joi.number().required()).length(2).required()
    }).required()
    
}).required();

const validate_site = (request, response, next) => {
    const { error, value } = site_schema.validate(request.body, { abortEarly: false });

    if (error) 
    {
        return response.status(400).json({
            success: false,
            message: error.details[0].message,
            errors: error.details.map((detail) => detail.message)
        });
    }

    request.body = value;
    return next();
};

module.exports = { validate_site };
