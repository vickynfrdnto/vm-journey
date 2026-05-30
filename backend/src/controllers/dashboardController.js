const { data } = require('../config/db');
const { calculateFinancialHealth, generateDeterministicInsights } = require('../services/financialEngine');

const getDashboardOverview = (req, res) => {
  try {
    const { coupleId } = req.user;
    if (!coupleId) return res.status(400).json({ message: 'Pengguna belum terikat dengan entitas hubungan.' });
    const couple = data.couples.find((c) => c.id === coupleId);
    if (!couple) return res.status(404).json({ message: 'Couple entity tidak ditemukan.' });

    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const userIds = data.users.filter((u) => u.coupleId === coupleId).map((u) => u.id);
    const txOfMonth = data.transactions.filter((t) => userIds.includes(t.userId) && new Date(t.transactionDate) >= startOfMonth);

    const totalIncome = txOfMonth.filter((t) => t.type === 'INCOME').reduce((s, t) => s + Number(t.amount), 0);
    const totalExpense = txOfMonth.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + Number(t.amount), 0);

    const wallets = data.wallets.filter((w) => w.coupleId === coupleId);
    const goals = data.goals.filter((g) => g.coupleId === coupleId);

    const metrics = calculateFinancialHealth(totalIncome, totalExpense, goals, wallets);

    const catTotals = {};
    txOfMonth.filter((t) => t.type === 'EXPENSE').forEach((t) => {
      catTotals[t.category] = (catTotals[t.category] || 0) + Number(t.amount);
    });
    const topCategories = Object.entries(catTotals)
      .sort((a, b) => b[1] - a[1])
      .map(([category, total]) => ({ category, total }));

    const insights = generateDeterministicInsights(metrics, topCategories, couple.targetWeddingDate);

    // Monthly trend (last 6 calendar months from current month, including months with no data)
    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const ms = new Date(d.getFullYear(), d.getMonth(), 1);
      const me = new Date(d.getFullYear(), d.getMonth() + 1, 1);
      const tx = data.transactions.filter((t) => userIds.includes(t.userId) && new Date(t.transactionDate) >= ms && new Date(t.transactionDate) < me);
      monthlyTrend.push({
        name: d.toLocaleDateString('id-ID', { month: 'short' }),
        Masuk: tx.filter((t) => t.type === 'INCOME').reduce((s, t) => s + Number(t.amount), 0),
        Keluar: tx.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + Number(t.amount), 0),
      });
    }

    return res.status(200).json({
      coupleName: couple.name,
      anniversaryDate: couple.anniversaryDate,
      targetWeddingDate: couple.targetWeddingDate,
      summary: { totalIncome, totalExpense, netCashflow: totalIncome - totalExpense },
      metrics,
      insights,
      topCategories,
      monthlyTrend,
      wallets,
      goals,
    });
  } catch (e) {
    return res.status(500).json({ message: 'Gagal memproses data dashboard.', error: e.message });
  }
};

module.exports = { getDashboardOverview };
