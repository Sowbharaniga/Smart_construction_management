const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
  projectId: {
    type: String,
    required: true
  },
  materialType: {
    type: String,
    required: true
  },
  division: {
    type: String,
    default: ''
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  unit: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  date: {
    type: Date,
    required: true
  },
  recordType: {
    type: String,
    enum: ['usage', 'purchase'],
    required: true
  },
  // Purchase specific fields
  supplier: {
    type: String,
    default: ''
  },
  unitPrice: {
    type: Number,
    default: 0
  },
  totalCost: {
    type: Number,
    default: 0
  },
  deliveryNote: {
    type: String,
    default: ''
  },
  invoiceNumber: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Calculate totalCost before saving
materialSchema.pre('save', function(next) {
  if (this.recordType === 'purchase' && this.unitPrice && this.quantity) {
    this.totalCost = this.unitPrice * this.quantity;
  }
  next();
});

module.exports = mongoose.model('Material', materialSchema);