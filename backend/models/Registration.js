const mongoose = require('mongoose');

const registrationsch = new mongoose.Schema({

    event: {type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true},
    user: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
    type: {type: String, enum: ['Normal', 'Merchandise'], required: true},
    customData: { type: Map, of: String },
    attendance: { type: Boolean, default: false },
    paymentproof: {type: String},
    status: {type: String, enum: ['Pending', 'Approved', 'Rejected', 'Registered', 'Cancelled'], default: 'Registered'},
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
    ticketId: { type: String, unique: true },

}, { timestamps: true });

registrationsch.index({ event: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('Registration', registrationsch);