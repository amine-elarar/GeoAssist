const Joi = require('joi');
const Roles = require('../constances/roles.js');



const register_schema = Joi.object({
    name: Joi.string().trim().required(),
    email: Joi.string().trim().email().required(),
    password: Joi.string().required(),
    role: Joi.string().valid(Roles.Client, Roles.Technicien).required()
}).required();

const login_schema = Joi.object({
    email: Joi.string().trim().email().required(),
    password: Joi.string().required()
}).required();

const validate_schema = (schema, request, response, next) => {
    const { error, value } = schema.validate(request.body, { abortEarly: false });

    if (error) {
        return response.status(400).json({
            success: false,
            message: error.details[0].message,
            errors: error.details.map((detail) => detail.message)
        });
    }

    request.body = value;
    return next();
};

const validate_register = (request, response, next) =>
    validate_schema(register_schema, request, response, next);

const validate_login = (request, response, next) =>
    validate_schema(login_schema, request, response, next);

module.exports = { validate_register, validate_login };
