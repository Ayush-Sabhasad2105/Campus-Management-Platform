const mongoose = require('mongoose');

const usersch = new mongoose.Schema({

    firstname : {type: String, required: true},
    lastname : {type: String},
    email : {type: String, required: true, unique: true},
    password: {type: String, required: true},
    phonenumber: {type : String},
    role : {type: String, enum: ['participant', 'organizer', 'admin'], default: 'participant'},
    isIIIT: {type: Boolean, default: false},
    collegename: {type: String},
    interests: [{type: String}],
    followedclubs: [{type: mongoose.Schema.Types.ObjectId, ref: 'User'}],

    organizername: {type: String},
    contactemail: {type: String},
    description: {type: String},
    isArchived: { type: Boolean, default: false },
    resetPasswordRequested: { type: Boolean, default: false },

    category: {type: String},
    contactNumber: {type: String},
    discordWebhook: {type: String},

}, {timestamps: true});

module.exports = mongoose.model('User', usersch);