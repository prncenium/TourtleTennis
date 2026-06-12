const mongoose = require('mongoose');

const backhandStepSchema = new mongoose.Schema({
  stepNumber:  { type: Number, required: true },
  title:       { type: String, required: true },
  description: { type: String },
  cue:         { type: String },
  variant:     { type: String, enum: ['two-handed', 'one-handed'], required: true },
  order:       { type: Number, default: 0 },
});

module.exports = mongoose.model('BackhandStep', backhandStepSchema);
