const mongoose = require('mongoose');

const forehandStepSchema = new mongoose.Schema({
  stepNumber:  { type: Number, required: true },
  title:       { type: String, required: true },
  description: { type: String },
  cue:         { type: String },
  order:       { type: Number, default: 0 },
});

module.exports = mongoose.model('ForehandStep', forehandStepSchema);
