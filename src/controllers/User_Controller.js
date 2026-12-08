const { checkout } = require('../app');
const User = require('../models/User.js');
const bcrypt = require('bcrypt');



const  Register =  async(request, response)=> 
{
    try 
    {
        const  {name, email, password , role} = request.body;
        
        // check if   inputs  is empty;
          
        const error = [];

        if (!name || !email || !password  || !role) 
            return response.status(400).json({ message: "All fields are required"});

        const  ckeck_email =  await  User.findOne({email});
        if(ckeck_email)
            return  response.status(409).json({message:"Email already exists"})

        const  password_hash =  await  bcrypt.hash(password, 10);

        const  user_nw  = await  User.create({
            name, email ,  password:password_hash, role
        })
        return response.status(201).json({
            success:true,
            message:"User registered successfull",
            user:
            {
                id: user_nw._id,
                name: user_nw.name,
                email:user_nw.email,
                role:user_nw.role
            }
        })


        
        
    } catch (error)
    {
        console.error(error);
        response.json({success:false})
        
        
    }

}


const Login = async(request , response)=> 
{
    try
    {

    }catch(error)
    {

    }
}
module.exports =  {Register}