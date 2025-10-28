const mongoose = require('mongoose')

const customerSchema = new mongoose.Schema({

    name: String,
    age: Number
});

// to export the modle 
module.exports = mongoose.model('Customer', customerSchema);