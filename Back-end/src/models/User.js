const mongoose = require('mongoose');
const Roles = require('../constances/roles.js');

const  user_schema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
    },
    email:{
        type:String,
        required:true,
        unique:true
        
    },
    password:{
        type:String,
        required:true
    },
    role:{
        type:String,
        enum: [Roles.Client,Roles.Technicien],
        required:true,
    }
}  ,{timestamps: true})

const  user_model =  mongoose.model('User', user_schema) ;
module.exports = user_model