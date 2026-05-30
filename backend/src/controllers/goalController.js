const { v4: uuid } = require('uuid');
const { data, save } = require('../config/db');

const list = (req, res) => {
  const goals = data.goals.filter((g) => g.coupleId === req.user.coupleId);
  return res.status(200).json(goals);
};

const create = async (req, res) => {
  const { name, target, monthly, deadline, icon, color } = req.body;
  if (!name || !target) return res.status(400).json({ message: 'Nama & target wajib diisi.' });
  const goal = {
    id: uuid(),
    coupleId: req.user.coupleId,
    name,
    target: Number(target),
    saved: 0,
    monthly: Number(monthly) || 0,
    deadline: deadline || '',
    icon: icon || 'Target',
    color: color || '#D9B779',
  };
  data.goals.push(goal);
  await save();
  return res.status(201).json(goal);
};

const update = async (req, res) => {
  const goal = data.goals.find((g) => g.id === req.params.id && g.coupleId === req.user.coupleId);
  if (!goal) return res.status(404).json({ message: 'Target tidak ditemukan.' });
  ['name', 'target', 'saved', 'monthly', 'deadline', 'icon', 'color'].forEach((k) => {
    if (req.body[k] !== undefined) goal[k] = ['target', 'saved', 'monthly'].includes(k) ? Number(req.body[k]) : req.body[k];
  });
  await save();
  return res.status(200).json(goal);
};

const remove = async (req, res) => {
  const before = data.goals.length;
  data.goals = data.goals.filter((g) => !(g.id === req.params.id && g.coupleId === req.user.coupleId));
  if (data.goals.length === before) return res.status(404).json({ message: 'Target tidak ditemukan.' });
  await save();
  return res.status(204).end();
};

const contribute = async (req, res) => {
  const goal = data.goals.find((g) => g.id === req.params.id && g.coupleId === req.user.coupleId);
  if (!goal) return res.status(404).json({ message: 'Target tidak ditemukan.' });
  const amt = Number(req.body.amount);
  if (isNaN(amt) || amt <= 0) return res.status(400).json({ message: 'Nominal kontribusi tidak valid.' });
  goal.saved = Number(goal.saved) + amt;
  await save();
  return res.status(200).json(goal);
};

module.exports = { list, create, update, remove, contribute };
