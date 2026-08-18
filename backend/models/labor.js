const mongoose = require('mongoose');

const laborSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  laborType: {
    type: String,
    required: true,
    enum: ['Mason', 'Helper', 'Carpenter', 'Electrician', 'Plumber']
  },
  numberOfWorkers: {
    type: Number,
    required: true,
    min: 1
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  rate: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    default: ''
  },
  totalWage: {
    type: Number,
    required: true,
    default: 0 // Add default value
  }
}, {
  timestamps: true
});

// Calculate total wage before validate and save
laborSchema.pre('validate', function(next) {
  if (this.rate !== undefined && this.numberOfWorkers !== undefined) {
    this.totalWage = Number(this.rate) * Number(this.numberOfWorkers);
  }
  next();
});

laborSchema.pre('save', function(next) {
  if (this.rate !== undefined && this.numberOfWorkers !== undefined) {
    this.totalWage = Number(this.rate) * Number(this.numberOfWorkers);
  }
  next();
});

module.exports = mongoose.model('Labor', laborSchema);