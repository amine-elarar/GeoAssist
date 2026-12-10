const express = require('express');


const { Register, Login, get_profile } = require('../controllers/user_controller.js');
const auth_middleware = require('../middlewares/auth_middleware.js');
const { validate_register, validate_login } = require('../validations/auth_validation.js');

const route = express.Router();

route.post('/register', validate_register, Register);
route.post('/login', validate_login, Login);
route.get('/me', auth_middleware, get_profile);

module.exports = route;