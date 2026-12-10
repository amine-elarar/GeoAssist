const   express =require('express');
const  cors =  require('cors')

// const  user_route = require('./routes/use_Route.js');
const auth_route = require('./routes/auth_route.js');
const secteur_route = require('./routes/secteur_route.js');
const site_route = require('./routes/site_route.js');

const app =  express();



app.use(express.json());
app.use(cors());

// const  test_Route  =  require('./routes/testRoute.js');
// app.use('/api',  test_Route);


app.use('/api/auth', auth_route);
app.use('/api/secteurs', secteur_route);
app.use('/api/sites', site_route);


app.get('/api/test', (req, res) => {
    res.send('Server works');
});
module.exports  = app;