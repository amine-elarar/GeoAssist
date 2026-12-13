const Joi = require('joi');
const Roles = require('../constances/roles.js');
const validate_body = require('./validate_body.js');

const register_schema = Joi.object({
    name: Joi.string().trim().required(),
    email: Joi.string().trim().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid(Roles.Client, Roles.Technicien).default(Roles.Client)
}).required();

const login_schema = Joi.object({
    email: Joi.string().trim().email().required(),
    password: Joi.string().required()
}).required();

const validate_register = validate_body(register_schema);
const validate_login = validate_body(login_schema);

module.exports = { validate_register, validate_login };
