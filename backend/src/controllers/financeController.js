const path = require('path');
const { v4: uuid } = require('uuid');
const { data, save } = require('../config/db');

const getWallets = (req, res) => {
  const wallets = data.wallets.filter((w) => w.coupleId === req.user.coupleId);
  return res.status(200).json(wallets);
};

const getTransactions = (req, res) => {
  try {
    const userIds = data.users.filter((u) => u.coupleId === req.user.coupleId).map((u) => u.id);
    let txs = data.transactions.filter((t) => userIds.includes(t.userId));
    if (req.query.type && req.query.type !== 'ALL') txs = txs.filter((t) => t.type === req.query.type);
    if (req.query.q) {
      const q = req.query.q.toLowerCase();
      txs = txs.filter((t) => (t.category + ' ' + (t.description || '')).toLowerCase().includes(q));
    }
    const formatted = txs
      .sort((a, b) => (a.transactionDate < b.transactionDate ? 1 : -1))
      .map((t) => {
        const w = data.wallets.find((x) => x.id === t.walletId);
        return {
          id: t.id,
          transactionDate: t.transactionDate,
          category: t.category,
          description: t.description,
          type: t.type,
          amount: Number(t.amount),
          wallet: { id: w?.id, name: w?.name || 'Unknown' },
          attachmentUrl: t.attachmentUrl || null,
        };
      });
    return res.status(200).json(formatted);
  } catch (e) {
    return res.status(500).json({ message: 'Gagal memuat mutasi rekening.', error: e.message });
  }
};

const createTransaction = async (req, res) => {
  try {
    const { amount, type, category, description, walletId } = req.body;
    const numericAmount = parseFloat(amount);
    if (!walletId || isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ message: 'Data nominal & dompet wajib diisi valid.' });
    }
    if (!['INCOME', 'EXPENSE'].includes(type)) return res.status(400).json({ message: 'Tipe transaksi tidak valid.' });

    const wallet = data.wallets.find((w) => w.id === walletId && w.coupleId === req.user.coupleId);
    if (!wallet) return res.status(404).json({ message: 'Sumber dana tidak ditemukan.' });

    if (type === 'INCOME') wallet.balance = Number(wallet.balance) + numericAmount;
    else {
      const newBal = Number(wallet.balance) - numericAmount;
      if (newBal < 0) return res.status(400).json({ message: `Saldo pada ${wallet.name} tidak mencukupi.` });
      wallet.balance = newBal;
    }

    const tx = {
      id: uuid(),
      userId: req.user.id,
      walletId,
      type,
      category: category || 'Lainnya',
      description: description || '',
      amount: numericAmount,
      transactionDate: new Date().toISOString(),
      attachmentUrl: req.file ? `/uploads/attachments/${path.basename(req.file.path)}` : null,
    };
    data.transactions.unshift(tx);
    await save();
    return res.status(201).json({ message: 'Transaksi berhasil dibukukan.', transactionId: tx.id, transaction: tx });
  } catch (e) {
    return res.status(400).json({ message: e.message || 'Gagal memproses transaksi.' });
  }
};

const deleteTransaction = async (req, res) => {
  const userIds = data.users.filter((u) => u.coupleId === req.user.coupleId).map((u) => u.id);
  const tx = data.transactions.find((t) => t.id === req.params.id && userIds.includes(t.userId));
  if (!tx) return res.status(404).json({ message: 'Transaksi tidak ditemukan.' });
  // reverse wallet balance
  const w = data.wallets.find((x) => x.id === tx.walletId);
  if (w) w.balance = Number(w.balance) + (tx.type === 'INCOME' ? -Number(tx.amount) : Number(tx.amount));
  data.transactions = data.transactions.filter((t) => t.id !== tx.id);
  await save();
  return res.status(200).json({ message: 'Transaksi dihapus.' });
};

module.exports = { getWallets, getTransactions, createTransaction, deleteTransaction };
