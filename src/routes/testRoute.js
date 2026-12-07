const  express = require('express');


const  route1  = express.Router();



route1.get('/test', (req, res) =>  {  res.send("test de route ")})


module.exports  =  route1