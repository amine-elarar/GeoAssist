const express = require('express');

const { create_site, get_sites, update_site } = require('../controllers/site_controller.js');
const { validate_site, validate_site_update } = require('../validations/site_validation.js');
const auth_middleware = require('../middlewares/auth_middleware.js');
const role_middleware = require('../middlewares/role_middleware.js');
const Roles = require('../constances/roles.js');

const route = express.Router();

route.get('/', auth_middleware, role_middleware(Roles.Client), get_sites);
route.post('/', auth_middleware, role_middleware(Roles.Client), validate_site, create_site);
route.patch('/:id', auth_middleware, role_middleware(Roles.Client), validate_site_update, update_site);

module.exports = route;
