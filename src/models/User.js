const mongoose = require('mongoose');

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
        type: mongoose.Schema.Types.ObjectId,
        ref:'Role',
        required:true,
    }
}  ,{timestamps: true})

const  User_model =  mongoose.model('User', user_schema) ;
module.exports = User_model