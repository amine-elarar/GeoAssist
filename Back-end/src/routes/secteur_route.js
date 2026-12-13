const express = require('express');
const { get_secteurs } = require('../controllers/secteur_controller');

const router = express.Router();

router.get('/', get_secteurs);

module.exports = router;
