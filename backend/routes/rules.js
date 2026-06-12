const router = require('express').Router();
const Rule   = require('../models/Rule');

router.get('/', async (_req, res) => {
  try {
    const rules = await Rule.find().sort({ category: 1, order: 1 });
    res.json(rules);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
