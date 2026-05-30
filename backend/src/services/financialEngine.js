const calculateFinancialHealth = (income, expenses, goals, currentWallets) => {
  const totalIncome = parseFloat(income) || 0;
  const totalExpense = parseFloat(expenses) || 0;
  const totalSavings = currentWallets.reduce((acc, c) => acc + parseFloat(c.balance || 0), 0);
  if (totalIncome <= 0) return {
    savingRate: '0.0', expenseRatio: '0.0', emergencyReadiness: '0.0',
    healthScore: 0, status: 'Kritis (Arus Kas Kosong)', totalSavings,
  };
  const savingRate = ((totalIncome - totalExpense) / totalIncome) * 100;
  const expenseRatio = (totalExpense / totalIncome) * 100;
  const idealEmergency = totalExpense * 6;
  const emergencyReadiness = idealEmergency > 0 ? (totalSavings / idealEmergency) * 100 : 100;
  let healthScore = 50;
  if (savingRate >= 30) healthScore += 25; else if (savingRate >= 10) healthScore += 10; else healthScore -= 20;
  if (expenseRatio <= 50) healthScore += 15; else if (expenseRatio > 75) healthScore -= 25;
  if (emergencyReadiness >= 100) healthScore += 10; else if (emergencyReadiness < 40) healthScore -= 10;
  healthScore = Math.max(1, Math.min(100, Math.round(healthScore)));
  let status = 'Sangat Sehat';
  if (healthScore < 45) status = 'Memerlukan Evaluasi Serius';
  else if (healthScore < 75) status = 'Cukup Stabil';
  return {
    savingRate: Math.max(0, savingRate).toFixed(1),
    expenseRatio: expenseRatio.toFixed(1),
    emergencyReadiness: Math.min(100, emergencyReadiness).toFixed(1),
    healthScore, status, totalSavings,
  };
};

const generateDeterministicInsights = (metrics, topCategories, targetWeddingDate) => {
  const insights = [];
  const { healthScore, savingRate } = metrics;
  const diffMonths = Math.ceil(Math.abs(new Date(targetWeddingDate) - new Date()) / (1000 * 60 * 60 * 24 * 30.5));
  if (healthScore >= 75) insights.push(`Kondisi keuangan kalian aman (${healthScore}/100). Ideal untuk akselerasi tabungan akad.`);
  else insights.push('Peringatan Arus Kas: Rasio pengeluaran kalian melebihi batas ideal. Batasi pos non-prioritas.');
  if (parseFloat(savingRate) < 30) insights.push('Tingkatkan saving rate hingga 30% dari take-home pay gabungan untuk amankan DP vendor.');
  if (topCategories.length > 0) insights.push(`Fokus Penghematan: Pos pengeluaran terbesar bulan ini adalah '${topCategories[0].category}'. Review bersama pasangan di akhir bulan.`);
  insights.push(`Tersisa ±${diffMonths} bulan menuju tanggal akad. Tetap konsisten menabung!`);
  return insights;
};

module.exports = { calculateFinancialHealth, generateDeterministicInsights };
