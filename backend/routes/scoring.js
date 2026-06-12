const router     = require('express').Router();
const ScoreLevel = require('../models/ScoreLevel');

router.get('/', async (_req, res) => {
  try {
    const scores = await ScoreLevel.find().sort({ order: 1 });
    res.json(scores);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
