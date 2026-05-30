const jwt = require('jsonwebtoken');
const { data } = require('../config/db');

const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Akses ditolak. Token tidak ditemukan.' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = data.users.find((u) => u.id === decoded.id);
    if (!user) return res.status(401).json({ message: 'Sesi tidak valid.' });
    req.user = { id: user.id, name: user.name, role: user.role, coupleId: user.coupleId, email: user.email };
    req.token = token;
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Token tidak valid atau kedaluwarsa.' });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Anda tidak memiliki hak akses.' });
  next();
};

module.exports = { authenticate, authorize };
