const mongoose = require('mongoose');

const ScoreLevelSchema = new mongoose.Schema({
  value: { type: String, required: true },
  label: { type: String, required: true },
  order: { type: Number, required: true },
  isWin: { type: Boolean, default: false },
});

module.exports = mongoose.model('ScoreLevel', ScoreLevelSchema);
