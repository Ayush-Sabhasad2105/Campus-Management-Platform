const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({

  name: { type: String, required: true },
  leader: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, 
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  inviteCode: { type: String, unique: true, required: true }, 
  isComplete: { type: Boolean, default: false },
  
}, { timestamps: true });

module.exports = mongoose.model('Team', teamSchema);