const router = require('express').Router();
const Volley = require('../models/Volley');

router.get('/', async (_req, res) => {
  try {
    const data = await Volley.find().sort({ order: 1 });
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
