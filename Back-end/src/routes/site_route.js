
const express = require('express');

const { create_site } = require('../controllers/site_controller.js');
const { validate_site } = require('../validations/site_validation.js');
const auth_middleware = require('../middlewares/auth_middleware.js');

const role_middleware = require('../middlewares/role_middleware.js');
const route = express.Router();


route.post('/', auth_middleware,role_middleware('CLIENT'), validate_site, create_site);

module.exports = route;
