const mongoose = require('mongoose');

const TechniqueSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  type:        { type: String, enum: ['forehand', 'backhand'], required: true },
  subtitle:    { type: String },
  description: { type: String },
  steps:       [{ type: String }],
  order:       { type: Number, default: 0 },
});

module.exports = mongoose.model('Technique', TechniqueSchema);
