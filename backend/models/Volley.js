const mongoose = require('mongoose');

const volleySchema = new mongoose.Schema({
  name:       { type: String, required: true },
  tagline:    { type: String },
  tips:       [String],
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'] },
  category:   { type: String, enum: ['standard', 'aggressive', 'defensive', 'specialty'] },
  order:      { type: Number, default: 0 },
});

module.exports = mongoose.model('Volley', volleySchema);
