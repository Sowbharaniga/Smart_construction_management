// models/Progress.js
const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  division: {
    type: String,
    required: true
  },
  progress: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  date: {
    type: Date,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  media: [{
    type: String
  }],
  viewed: {
    type: Boolean,
    default: false
  },
  dateUpdated: {
    type: Date,
    default: Date.now
  },
  messages: [{
    type: String
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Progress', progressSchema, 'progresses');