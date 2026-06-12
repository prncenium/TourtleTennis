const router         = require('express').Router();
const CourtDimension = require('../models/CourtDimension');

router.get('/', async (_req, res) => {
  try {
    const dims = await CourtDimension.find().sort({ order: 1 });
    res.json(dims);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
