require('dotenv').config();
const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');

const app = express();
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  process.env.FRONTEND_URL,   // set this in Render to your Vercel URL
].filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.some(o => origin.startsWith(o))) return cb(null, true);
    cb(new Error('CORS: origin not allowed'));
  },
}));
app.use(express.json());

app.use('/api/rules',      require('./routes/rules'));
app.use('/api/court',      require('./routes/court'));
app.use('/api/techniques', require('./routes/techniques'));
app.use('/api/serve',      require('./routes/serve'));
app.use('/api/scoring',    require('./routes/scoring'));
app.use('/api/volleys',    require('./routes/volleys'));
app.use('/api/forehand',   require('./routes/forehand'));
app.use('/api/backhand',   require('./routes/backhand'));
app.use('/api/chat',       require('./routes/chat'));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

const PORT      = process.env.PORT      || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/tourtle-tennis';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => console.log(`🎾 Server running on http://localhost:${PORT}`));
  })
  .catch(err => { console.error('MongoDB error:', err); process.exit(1); });
