const mongoose = require('mongoose');

const RuleSchema = new mongoose.Schema(
  {
    title:       { type: String, required: true },
    description: { type: String, required: true },
    category:    { type: String, enum: ['basic', 'general'], required: true },
    tagLabel:    { type: String, default: 'Rule' },
    tagColor:    { type: String, enum: ['default', 'red', 'green', 'amber'], default: 'default' },
    order:       { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Rule', RuleSchema);
