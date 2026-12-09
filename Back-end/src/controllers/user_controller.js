const User = require('../models/User.js');
const bcrypt = require('bcrypt');
const { request, response } = require('express');
const jwt = require('jsonwebtoken');

require('dotenv').config();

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
        const {email,password} = request.body;
        if(!email || !password)
        {
            return response.status(400).json({message: "email and pass is required"})
                
        } 
        const  user = await User.findOne({email}) ;
        if(!user)
        {   
            return response.status(404).json({message:"user not found "}); 
        }

        const check_password_ismatch  = await bcrypt.compare(password , user.password);
        if(!check_password_ismatch)
        {
            return response.status(401).json({message:"email or password invalid"})
        }
        

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_KEY,
            { expiresIn: '1d' }
        );

        return response.status(200).json({
            success: true,
            message: "Login successful",
            token: token,
            user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
            }
        });
        


    }

    catch(error) {
    console.error(error);
    return response.status(500).json({
        success: false,
        message: "Server error"
    });
}
}


const get_profile  = async(request, response)=>
{
    try {
        const  find_user = await User.findById(request.user.id).select('-password');
        if(!find_user)
            return  response.status(404).json({message:"user not found"});

        return response.status(200).json({
            success: true,
            find_user
        });
        
    } catch (error)
    {
     return response.status(500).json({
            message: "Server error"
        });   
    }
} 
module.exports =  {Register , Login, get_profile}