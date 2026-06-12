const mongoose = require('mongoose');

const CourtDimensionSchema = new mongoose.Schema({
  value: { type: String, required: true },
  label: { type: String, required: true },
  order: { type: Number, default: 0 },
});

module.exports = mongoose.model('CourtDimension', CourtDimensionSchema);
