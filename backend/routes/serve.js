const router    = require('express').Router();
const ServeStep = require('../models/ServeStep');

router.get('/', async (_req, res) => {
  try {
    const steps = await ServeStep.find().sort({ category: 1, stepNumber: 1 });
    res.json(steps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
