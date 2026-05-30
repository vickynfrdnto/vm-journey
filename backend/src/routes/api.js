const express = require('express');
const router = express.Router();

const auth = require('../controllers/authController');
const dash = require('../controllers/dashboardController');
const fin = require('../controllers/financeController');
const goal = require('../controllers/goalController');
const couple = require('../controllers/coupleController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

// PUBLIC
router.post('/auth/register', auth.registerCouple);
router.post('/auth/login', auth.login);

// PROTECTED — Auth
router.post('/auth/logout', authenticate, auth.logout);
router.get('/auth/me', authenticate, auth.me);
router.get('/auth/security-logs', authenticate, auth.getSecurityLogs);

// PROTECTED — Dashboard
router.get('/dashboard/overview', authenticate, dash.getDashboardOverview);

// PROTECTED — Finance
router.get('/finance/wallets', authenticate, fin.getWallets);
router.get('/finance/transactions', authenticate, fin.getTransactions);
router.post('/finance/transactions', authenticate, upload.single('attachment'), fin.createTransaction);
router.delete('/finance/transactions/:id', authenticate, fin.deleteTransaction);

// PROTECTED — Goals
router.get('/goals', authenticate, goal.list);
router.post('/goals', authenticate, goal.create);
router.patch('/goals/:id', authenticate, goal.update);
router.delete('/goals/:id', authenticate, goal.remove);
router.post('/goals/:id/contribute', authenticate, goal.contribute);

// PROTECTED — Couple (notes, agreements, settings)
router.get('/couple', authenticate, couple.getCouple);
router.patch('/couple', authenticate, couple.updateCouple);
router.get('/couple/notes', authenticate, couple.getNotes);
router.post('/couple/notes', authenticate, couple.addNote);
router.delete('/couple/notes/:id', authenticate, couple.deleteNote);
router.get('/couple/agreements', authenticate, couple.getAgreements);
router.put('/couple/agreements', authenticate, couple.upsertAgreement);

module.exports = router;
