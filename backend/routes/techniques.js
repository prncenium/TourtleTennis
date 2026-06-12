const router    = require('express').Router();
const Technique = require('../models/Technique');

router.get('/', async (_req, res) => {
  try {
    const techniques = await Technique.find().sort({ order: 1 });
    res.json(techniques);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
