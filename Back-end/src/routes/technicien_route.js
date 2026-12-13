const express = require('express');
const auth_middleware = require('../middlewares/auth_middleware.js');
const role_middleware = require('../middlewares/role_middleware.js');
const Roles = require('../constances/roles.js');
const {
    validate_position,
    validate_disponibilite
} = require('../validations/technicien_validation.js');
const {
    update_position,
    update_disponibilite
} = require('../controllers/technicien_controller.js');

const route = express.Router();

route.patch(
    '/me/position',
    auth_middleware,
    role_middleware(Roles.Technicien),
    validate_position,
    update_position
);

route.patch(
    '/me/disponibilite',
    auth_middleware,
    role_middleware(Roles.Technicien),
    validate_disponibilite,
    update_disponibilite
);

module.exports = route;
