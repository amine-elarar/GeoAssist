const express = require('express');

const { get_secteurs  } = require('../controllers/user_controller.js');

const route = express.Router();


route.get('/', get_secteurs);

module.exports = route;