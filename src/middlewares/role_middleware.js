 const  User =  require('../models/User.js');



const role_middleware = (allowed_role) => {
    return (request, response, next) => {

        if (request.user.role !== allowed_role) {
            return response.status(403).json({
                message: "You don't have permission"
            });
        }

        next();
    };
};

module.exports = role_middleware;
