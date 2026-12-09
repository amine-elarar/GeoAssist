const express = require('express');

const { Register, Login, get_profile } = require('../controllers/user_controller.js');
const auth_middleware = require('../middlewares/auth_middleware.js');

const route = express.Router();

route.post('/register', Register);
route.post('/login', Login);
route.get('/me', auth_middleware, get_profile);

module.exports = route;