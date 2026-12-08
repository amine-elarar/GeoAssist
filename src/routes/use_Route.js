const  express =  require('express');



const {Register} = require('../controllers/User_Controller.js');

const route = express.Router();


route.post('/register', Register);

module.exports = route;