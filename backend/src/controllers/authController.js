const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuid } = require('uuid');
const { data, save } = require('../config/db');

const signToken = (user) =>
  jwt.sign({ id: user.id, role: user.role, coupleId: user.coupleId }, process.env.JWT_SECRET, { expiresIn: '7d' });

const audit = (userId, action, req) => {
  data.auditLogs.unshift({
    id: uuid(), userId, action,
    ipAddress: req.ip || req.connection?.remoteAddress || '-',
    userAgent: req.headers['user-agent'] || '-',
    timestamp: new Date().toISOString(),
  });
  // keep last 200
  if (data.auditLogs.length > 200) data.auditLogs.length = 200;
};

const registerCouple = async (req, res) => {
  try {
    const { email, password, name, role, anniversaryDate, targetWeddingDate } = req.body;
    if (!email || !password || !name) return res.status(400).json({ message: 'Email, password, dan nama wajib diisi.' });
    if (data.users.find((u) => u.email === email)) return res.status(400).json({ message: 'Email sudah terdaftar.' });

    const couple = {
      id: uuid(),
      name: `Journey ${name} & Partner`,
      anniversaryDate: anniversaryDate || new Date().toISOString().slice(0, 10),
      targetWeddingDate: targetWeddingDate || new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    };
    const user = {
      id: uuid(), email, password: await bcrypt.hash(password, 10),
      name, role: role || 'OWNER', coupleId: couple.id, isVerified: true, createdAt: new Date().toISOString(),
    };
    data.couples.push(couple);
    data.users.push(user);
    audit(user.id, 'USER_REGISTER', req);
    await save();
    return res.status(201).json({
      message: 'Registrasi berhasil. Akun pasangan diinisialisasi.',
      token: signToken(user),
      user: { id: user.id, name: user.name, role: user.role, coupleId: user.coupleId, email: user.email },
    });
  } catch (e) {
    return res.status(500).json({ message: 'Gagal registrasi.', error: e.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = data.users.find((u) => u.email === email);
    if (!user) return res.status(401).json({ message: 'Kombinasi email/password salah.' });
    if (!(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Kombinasi email/password salah.' });
    audit(user.id, 'USER_LOGIN', req);
    await save();
    return res.status(200).json({
      message: 'Autentikasi berhasil.',
      token: signToken(user),
      user: { id: user.id, name: user.name, role: user.role, coupleId: user.coupleId, email: user.email },
    });
  } catch (e) {
    return res.status(500).json({ message: 'Kesalahan server saat login.', error: e.message });
  }
};

const logout = async (req, res) => {
  audit(req.user.id, 'USER_LOGOUT', req);
  await save();
  return res.status(200).json({ message: 'Berhasil keluar dari sistem.' });
};

const me = (req, res) => res.status(200).json(req.user);

const getSecurityLogs = (req, res) => {
  const logs = data.auditLogs.filter((l) => l.userId === req.user.id).slice(0, 20);
  return res.status(200).json(logs);
};

module.exports = { registerCouple, login, logout, me, getSecurityLogs };
