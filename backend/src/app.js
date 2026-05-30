const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const apiRoutes = require('./routes/api');

dotenv.config();

const app = express();

app.use(cors({
  origin: (origin, cb) => cb(null, true), // permissive for dev/preview; lock down per env in prod
  credentials: true,
}));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/', (req, res) =>
  res.status(200).json({ status: 'Online', service: 'Vicky & Marisa Wedding Journey API' }));
app.get('/api/health', (req, res) => res.status(200).json({ ok: true, ts: Date.now() }));

app.use('/api', apiRoutes);

app.use((req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan.' }));
app.use((err, req, res, _next) => {
  console.error('[ERROR]', err.message);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`[Server] Wedding Journey API on http://localhost:${PORT}`));

module.exports = app;
