const mongoose = require('mongoose');

const passwordResetSchema = new mongoose.Schema({

    email: { type: String, required: true },
    clubName: { type: String, required: true },
    reason: { type: String, required: true },
    status: { 
        type: String, 
        enum: ['Pending', 'Approved', 'Rejected'], 
        default: 'Pending' 
    },
    adminComment: { type: String, default: '' },
    generatedPassword: { type: String, default: '' }
    
}, { timestamps: true });

module.exports = mongoose.model('PasswordReset', passwordResetSchema);