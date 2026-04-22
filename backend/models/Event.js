const mongoose = require('mongoose');

const eventsch = new mongoose.Schema({

  name: { type: String, required: true }, 
  description: { type: String, required: true }, 
  type: { type: String, enum: ['Normal', 'Merchandise'], required: true }, 
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date }, 
  enddate: { type: Date }, 
  location: { type: String },
  registrationdeadline: { type: Date }, 
  eligibility: { type: String, enum: ['IIIT-Only', 'Open-to-All'], default: 'Open-to-All' },
  limit: { type: Number }, 
  price: { type: Number, default: 0 },

  status: { type: String, enum: ['Draft', 'Published', 'Closed', 'Completed'], default: 'Draft'},
  image: { type: String }, 
  tags: [{ type: String }], 

  customForm: [{
    
      label: { type: String }, 
      fieldType: { type: String, enum: ['text', 'dropdown', 'checkbox', 'file'] },
      options: [{ type: String }],
      isRequired: { type: Boolean, default: false }
  }],

  registrationCount: { type: Number, default: 0 }, 

  merchandiseDetails: [{

      itemName: { type: String },
      variants: [{
          size: { type: String }, 
          color: { type: String }, 
          stockQuantity: { type: Number, default: 0 }
      }],
      purchaseLimit: { type: Number, default: 1 }

  }]

}, {timestamps: true});

module.exports = mongoose.model('Event', eventsch);