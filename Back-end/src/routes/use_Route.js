// const  express =  require('express');

// const  auth_middleware = require('../middlewares/auth_middleware.js')
// const  role_middleware = require('../middlewares/role_middleware.js')


// const {Register ,Login , get_profile} = require('../controllers/user_controller.js');

// const route = express.Router();


// route.post('/register', Register);
// route.post('/login', Login);


// route.get('/me')


// // route.get('/test-auth', auth_middleware, (request, response) => {
// //     response.json({
// //         message: 'You are authenticated',
// //         user: request.user
// //     });
// // });

// // route.post('/interventions', auth_middleware, role_middleware('CLIENT'), (req, res) => {
// //     res.json({
// //         message: "You are allowed to create an intervention",
// //         role: req.user.role
// //     });
// // });
// module.exports = route;