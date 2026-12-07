
const app = require('./app.js')


require("dotenv").config()



require('./config/connect_db.js')



app.listen(process.env.PORT , ()=> 
{
     console.log("server on  localhost:");
})

