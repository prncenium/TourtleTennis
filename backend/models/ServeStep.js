const mongoose = require('mongoose');

const ServeStepSchema = new mongoose.Schema({
  stepNumber:  { type: Number, required: true },
  title:       { type: String, required: true },
  description: { type: String, required: true },
  category:    { type: String, enum: ['grip', 'mechanics', 'fault'], required: true },
  variant:     { type: String, enum: ['default', 'green', 'red'], default: 'default' },
});

module.exports = mongoose.model('ServeStep', ServeStepSchema);
