const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuid } = require('uuid');

const DB_FILE = process.env.DB_FILE || path.join(__dirname, '..', '..', 'data', 'db.json');
fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });

const buildSeed = () => {
  const coupleId = uuid();
  const vickyId = uuid();
  const marisaId = uuid();
  const pass = bcrypt.hashSync('password123', 10);
  const today = new Date().toISOString();

  const wallets = [
    { id: uuid(), coupleId, name: 'BCA Bersama', type: 'BANK', balance: 96000000 },
    { id: uuid(), coupleId, name: 'GoPay', type: 'EWALLET', balance: 850000 },
    { id: uuid(), coupleId, name: 'Cash', type: 'CASH', balance: 1200000 },
    { id: uuid(), coupleId, name: 'Bibit', type: 'INVESTMENT', balance: 12000000 },
  ];
  const bca = wallets[0].id, gopay = wallets[1].id, bibit = wallets[3].id;

  return {
    couples: [{
      id: coupleId,
      name: 'Journey Vicky & Marisa',
      anniversaryDate: '2023-08-14',
      targetWeddingDate: '2027-05-15',
      createdAt: today,
    }],
    users: [
      { id: vickyId, email: 'vicky@journey.id', password: pass, name: 'Vicky', role: 'OWNER', coupleId, isVerified: true, createdAt: today },
      { id: marisaId, email: 'marisa@journey.id', password: pass, name: 'Marisa', role: 'PARTNER', coupleId, isVerified: true, createdAt: today },
    ],
    wallets,
    goals: [
      { id: uuid(), coupleId, name: 'Dana Menikah', icon: 'Gem', target: 150000000, saved: 96000000, monthly: 4000000, deadline: '2027-05-15', color: '#D9B779' },
      { id: uuid(), coupleId, name: 'DP Rumah Pertama', icon: 'Home', target: 120000000, saved: 41000000, monthly: 2500000, deadline: '2028-12-01', color: '#34D39E' },
      { id: uuid(), coupleId, name: 'Dana Pranikah', icon: 'Heart', target: 35000000, saved: 28000000, monthly: 2000000, deadline: '2026-10-01', color: '#F2A65A' },
      { id: uuid(), coupleId, name: 'Dana Darurat', icon: 'ShieldCheck', target: 60000000, saved: 38000000, monthly: 1500000, deadline: '', color: '#6FA8FF' },
      { id: uuid(), coupleId, name: 'Honeymoon Bali-Jepang', icon: 'Plane', target: 40000000, saved: 12000000, monthly: 1000000, deadline: '2027-07-01', color: '#B388FF' },
      { id: uuid(), coupleId, name: 'Furniture Rumah', icon: 'Sofa', target: 25000000, saved: 6000000, monthly: 800000, deadline: '2029-03-01', color: '#5AD1C8' },
    ],
    transactions: [
      { id: uuid(), userId: vickyId, walletId: bca, type: 'INCOME', category: 'Gaji', description: 'Payroll Vicky', amount: 10500000, transactionDate: '2026-05-23', attachmentUrl: null },
      { id: uuid(), userId: marisaId, walletId: bca, type: 'INCOME', category: 'Gaji', description: 'Payroll Marisa', amount: 8200000, transactionDate: '2026-05-23', attachmentUrl: null },
      { id: uuid(), userId: vickyId, walletId: bca, type: 'EXPENSE', category: 'Cicilan & Sewa', description: 'Sewa kontrakan', amount: 2500000, transactionDate: '2026-05-21', attachmentUrl: null },
      { id: uuid(), userId: marisaId, walletId: gopay, type: 'EXPENSE', category: 'Nongkrong', description: 'Dinner anniversary', amount: 480000, transactionDate: '2026-05-22', attachmentUrl: null },
      { id: uuid(), userId: vickyId, walletId: bca, type: 'INCOME', category: 'Freelance', description: 'Project desain', amount: 3500000, transactionDate: '2026-05-20', attachmentUrl: null },
      { id: uuid(), userId: vickyId, walletId: bibit, type: 'EXPENSE', category: 'Investasi', description: 'Reksadana bulanan', amount: 1000000, transactionDate: '2026-05-18', attachmentUrl: null },
      { id: uuid(), userId: marisaId, walletId: gopay, type: 'EXPENSE', category: 'Belanja', description: 'Keperluan dapur', amount: 620000, transactionDate: '2026-05-19', attachmentUrl: null },
      { id: uuid(), userId: vickyId, walletId: bca, type: 'EXPENSE', category: 'Transport', description: 'Bensin + tol', amount: 340000, transactionDate: '2026-05-17', attachmentUrl: null },
    ],
    notes: [
      { id: uuid(), coupleId, authorId: marisaId, authorName: 'Marisa', content: 'Jangan lupa survey vendor catering minggu depan ya 💕', createdAt: '2026-05-23T08:00:00.000Z' },
      { id: uuid(), coupleId, authorId: vickyId, authorName: 'Vicky', content: 'Sudah DP gedung 20% — sisa pelunasan Maret 2027', createdAt: '2026-05-22T11:00:00.000Z' },
      { id: uuid(), coupleId, authorId: marisaId, authorName: 'Marisa', content: 'Wishlist honeymoon: Kyoto musim semi 🌸', createdAt: '2026-05-18T20:00:00.000Z' },
    ],
    agreements: [
      { id: uuid(), coupleId, key: 'Kontribusi tabungan', value: '60% Vicky · 40% Marisa' },
      { id: uuid(), coupleId, key: 'Limit nongkrong / bulan', value: 'Rp 1.500.000' },
      { id: uuid(), coupleId, key: 'Dana darurat minimal', value: '6× pengeluaran bulanan' },
      { id: uuid(), coupleId, key: 'Review keuangan', value: 'Setiap akhir bulan, bersama ☕' },
    ],
    auditLogs: [],
  };
};

let data;
if (fs.existsSync(DB_FILE)) {
  try { data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); }
  catch (e) { console.error('DB corrupt, re-seeding:', e.message); data = buildSeed(); }
} else {
  data = buildSeed();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  console.log('[DB] Seed data created at', DB_FILE);
}

// Atomic-ish write: temp file + rename to avoid partial writes
let writePromise = Promise.resolve();
const save = () => {
  writePromise = writePromise.then(() => new Promise((resolve, reject) => {
    const tmp = DB_FILE + '.tmp';
    fs.writeFile(tmp, JSON.stringify(data, null, 2), (err) => {
      if (err) return reject(err);
      fs.rename(tmp, DB_FILE, (err2) => err2 ? reject(err2) : resolve());
    });
  }));
  return writePromise;
};

module.exports = { data, save, DB_FILE };
