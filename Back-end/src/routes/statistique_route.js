const express = require('express');
const auth_middleware = require('../middlewares/auth_middleware.js');
const role_middleware = require('../middlewares/role_middleware.js');
const Roles = require('../constances/roles.js');
const { get_secteur_statistics } = require('../controllers/statistique_controller.js');

const route = express.Router();

route.get(
    '/secteurs',
    auth_middleware,
    role_middleware(Roles.Client),
    get_secteur_statistics
);

module.exports = route;
