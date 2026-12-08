const  jwt = require('jsonwebtoken')


const auth_middleware = (request, response , next)=>
{
     try {

        const  auth_header =  request.headers.authorization;
         if(!auth_header || !auth_header.startsWith('Bearer '))
            return response.status(401).json({message:"please login first"})

         const token =  auth_header.substring(7);
         console.log(token);

         const  check_token = jwt.verify(token, process.env.JWT_KEY);
         console.log(check_token.role);

         request.user = check_token;

         next();


        
        
     } catch (error) {
         return response.status(401).json({
            message: 'Invalid or expired token'
        });
        
     }
}

module.exports = auth_middleware;