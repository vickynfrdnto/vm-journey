import { create } from 'zustand';
import api from '../lib/axios';

const useFinanceStore = create((set, get) => ({
  dashboardData: null,
  goals: [],
  transactions: [],
  wallets: [],
  notes: [],
  agreements: [],
  isLoading: false,
  error: null,

  fetchDashboard: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.get('/dashboard/overview');
      set({ dashboardData: data, goals: data.goals, wallets: data.wallets, isLoading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Gagal memuat dashboard', isLoading: false });
    }
  },

  fetchGoals: async () => {
    try { const { data } = await api.get('/goals'); set({ goals: data }); }
    catch (e) { set({ error: e.response?.data?.message || 'Gagal memuat target' }); }
  },
  addGoal: async (payload) => {
    const { data } = await api.post('/goals', payload);
    set({ goals: [...get().goals, data] }); return data;
  },
  updateGoal: async (id, payload) => {
    const { data } = await api.patch(`/goals/${id}`, payload);
    set({ goals: get().goals.map((g) => g.id === id ? data : g) }); return data;
  },
  deleteGoal: async (id) => {
    await api.delete(`/goals/${id}`);
    set({ goals: get().goals.filter((g) => g.id !== id) });
  },
  contributeGoal: async (id, amount) => {
    const { data } = await api.post(`/goals/${id}/contribute`, { amount });
    set({ goals: get().goals.map((g) => g.id === id ? data : g) }); return data;
  },

  fetchTransactions: async (type) => {
    const { data } = await api.get('/finance/transactions', { params: type && type !== 'ALL' ? { type } : {} });
    set({ transactions: data }); return data;
  },
  fetchWallets: async () => { const { data } = await api.get('/finance/wallets'); set({ wallets: data }); return data; },
  addTransaction: async (formData) => {
    const { data } = await api.post('/finance/transactions', formData,
      formData instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {});
    await get().fetchTransactions();
    await get().fetchWallets();
    return data;
  },
  deleteTransaction: async (id) => {
    await api.delete(`/finance/transactions/${id}`);
    set({ transactions: get().transactions.filter((t) => t.id !== id) });
  },

  fetchNotes: async () => { const { data } = await api.get('/couple/notes'); set({ notes: data }); return data; },
  addNote: async (content) => {
    const { data } = await api.post('/couple/notes', { content });
    set({ notes: [data, ...get().notes] }); return data;
  },
  deleteNote: async (id) => {
    await api.delete(`/couple/notes/${id}`);
    set({ notes: get().notes.filter((n) => n.id !== id) });
  },

  fetchAgreements: async () => { const { data } = await api.get('/couple/agreements'); set({ agreements: data }); return data; },
  upsertAgreement: async (key, value) => {
    const { data } = await api.put('/couple/agreements', { key, value });
    const list = get().agreements.filter((a) => a.key !== key).concat(data);
    set({ agreements: list }); return data;
  },
}));

export default useFinanceStore;
