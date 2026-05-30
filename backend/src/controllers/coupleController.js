const { v4: uuid } = require('uuid');
const { data, save } = require('../config/db');

const getNotes = (req, res) =>
  res.status(200).json(data.notes.filter((n) => n.coupleId === req.user.coupleId).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)));

const addNote = async (req, res) => {
  if (!req.body.content) return res.status(400).json({ message: 'Konten catatan wajib diisi.' });
  const note = {
    id: uuid(), coupleId: req.user.coupleId, authorId: req.user.id, authorName: req.user.name,
    content: req.body.content, createdAt: new Date().toISOString(),
  };
  data.notes.unshift(note);
  await save();
  return res.status(201).json(note);
};

const deleteNote = async (req, res) => {
  const before = data.notes.length;
  data.notes = data.notes.filter((n) => !(n.id === req.params.id && n.coupleId === req.user.coupleId));
  if (data.notes.length === before) return res.status(404).json({ message: 'Catatan tidak ditemukan.' });
  await save();
  return res.status(204).end();
};

const getAgreements = (req, res) =>
  res.status(200).json(data.agreements.filter((a) => a.coupleId === req.user.coupleId));

const upsertAgreement = async (req, res) => {
  const { key, value } = req.body;
  if (!key || !value) return res.status(400).json({ message: 'Key & value wajib diisi.' });
  let ag = data.agreements.find((a) => a.coupleId === req.user.coupleId && a.key === key);
  if (ag) ag.value = value;
  else { ag = { id: uuid(), coupleId: req.user.coupleId, key, value }; data.agreements.push(ag); }
  await save();
  return res.status(200).json(ag);
};

const getCouple = (req, res) => {
  const couple = data.couples.find((c) => c.id === req.user.coupleId);
  if (!couple) return res.status(404).json({ message: 'Couple tidak ditemukan.' });
  const members = data.users.filter((u) => u.coupleId === couple.id).map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role }));
  return res.status(200).json({ ...couple, members });
};

const updateCouple = async (req, res) => {
  const couple = data.couples.find((c) => c.id === req.user.coupleId);
  if (!couple) return res.status(404).json({ message: 'Couple tidak ditemukan.' });
  ['name', 'anniversaryDate', 'targetWeddingDate'].forEach((k) => { if (req.body[k] !== undefined) couple[k] = req.body[k]; });
  await save();
  return res.status(200).json(couple);
};

module.exports = { getNotes, addNote, deleteNote, getAgreements, upsertAgreement, getCouple, updateCouple };
