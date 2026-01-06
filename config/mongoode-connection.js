const mongoose = require('mongoose');
const config = require("config")
const dbgr = require("debug")("development:mongoose");

mongoose
.connect(`${config.get("MONGODB_URI")}/scatch`) // This will now result in mongodb://127.0.0.1:27017/scatch
.then(function(){
    dbgr("connected to mongodb")
})
.catch(function(err){
    dbgr(err)
})

module.exports = mongoose.connection;