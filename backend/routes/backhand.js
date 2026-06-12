const router = require('express').Router();
const BackhandStep = require('../models/BackhandStep');

router.get('/', async (_req, res) => {
  try {
    const data = await BackhandStep.find().sort({ variant: 1, order: 1 });
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
