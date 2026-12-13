const express = require('express');
const auth_middleware = require('../middlewares/auth_middleware.js');
const role_middleware = require('../middlewares/role_middleware.js');
const Roles = require('../constances/roles.js');
const {
    validate_create_intervention,
    validate_status_update,
    validate_note
} = require('../validations/intervention_validation.js');
const {
    create_intervention,
    get_interventions,
    get_nearby_interventions,
    get_intervention_by_id,
    accept_intervention,
    update_intervention_status,
    add_intervention_note
} = require('../controllers/intervention_controller.js');

const route = express.Router();

route.get('/', auth_middleware, get_interventions);
route.post(
    '/',
    auth_middleware,
    role_middleware(Roles.Client),
    validate_create_intervention,
    create_intervention
);
route.get(
    '/proches',
    auth_middleware,
    role_middleware(Roles.Technicien),
    get_nearby_interventions
);
route.get('/:id', auth_middleware, get_intervention_by_id);
route.patch(
    '/:id/prise-en-charge',
    auth_middleware,
    role_middleware(Roles.Technicien),
    accept_intervention
);
route.patch(
    '/:id/statut',
    auth_middleware,
    role_middleware(Roles.Technicien),
    validate_status_update,
    update_intervention_status
);
route.post(
    '/:id/notes',
    auth_middleware,
    validate_note,
    add_intervention_note
);

module.exports = route;
