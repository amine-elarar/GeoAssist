const   express =require('express');
const  cors =  require('cors')


const app =  express();



app.use(express.json());
app.use(cors());

const  test_Route  =  require('./routes/testRoute.js');
app.use('/api',  test_Route);

module.exports  = app;