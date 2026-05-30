import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ArrowUpRight, ArrowDownLeft, Filter, X, Loader2, Trash2, Paperclip } from 'lucide-react';
import useFinanceStore from '../../store/financeStore';
import { Panel, fmtRp, fmtRpShort } from '../../shared/UI';

export default function Transactions({ filterType = 'ALL' }) {
  const { transactions, wallets, fetchTransactions, fetchWallets, addTransaction, deleteTransaction } = useFinanceStore();
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState(filterType);

  const [form, setForm] = useState({ amount: '', type: 'EXPENSE', category: 'Lainnya', description: '', walletId: '' });
  const [attachment, setAttachment] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [err, setErr] = useState('');

  const load = async () => {
    setIsLoading(true);
    try {
      await fetchTransactions(activeFilter);
      const ws = await fetchWallets();
      if (ws && ws.length > 0 && !form.walletId) setForm((f) => ({ ...f, walletId: ws[0].id }));
    } catch (e) { console.error(e); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { setActiveFilter(filterType); }, [filterType]);
  useEffect(() => { load(); }, [activeFilter]); // eslint-disable-line

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    if (!form.amount || !form.walletId) { setErr('Nominal & dompet wajib diisi'); return; }
    setIsSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (attachment) fd.append('attachment', attachment);
      await addTransaction(fd);
      setIsModalOpen(false);
      setForm({ ...form, amount: '', description: '' });
      setAttachment(null);
      await load();
    } catch (e) {
      setErr(e.response?.data?.message || 'Gagal menyimpan transaksi');
    } finally { setIsSubmitting(false); }
  };

  const filtered = activeFilter === 'ALL' ? transactions : transactions.filter((t) => t.type === activeFilter);
  const totalIn = transactions.filter((t) => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
  const totalOut = transactions.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0);

  const titleMap = { ALL: 'Semua Transaksi', INCOME: 'Pemasukan', EXPENSE: 'Pengeluaran' };

  return (
    <div className="p-6 space-y-5 overflow-y-auto scrollbar-thin h-full">
      <div className="grid grid-cols-3 gap-3">
        {[
          { l: 'Total Pemasukan', v: totalIn, c: '#34D39E', I: ArrowUpRight },
          { l: 'Total Pengeluaran', v: totalOut, c: '#F2A65A', I: ArrowDownLeft },
          { l: 'Cashflow Net', v: totalIn - totalOut, c: '#D4AF37', I: Filter },
        ].map(({ l, v, c, I }) => (
          <div key={l} className="glass-panel rounded-2xl p-4">
            <div className="flex items-center gap-2">
              <I size={14} style={{ color: c }} />
              <span className="text-xs text-slate-400">{l}</span>
            </div>
            <div className="font-serif-display text-xl text-white mt-2">{fmtRpShort(v)}</div>
          </div>
        ))}
      </div>

      <Panel title={titleMap[activeFilter]} subtitle={`${filtered.length} entri`}
        right={
          <div className="flex items-center gap-2">
            <div className="flex gap-1 p-0.5 bg-slate-900/50 rounded-lg border border-slate-800">
              {['ALL', 'INCOME', 'EXPENSE'].map((t) => (
                <button key={t} onClick={() => setActiveFilter(t)}
                  className={`px-2.5 py-1 text-[11px] rounded ${activeFilter === t ? 'bg-fintech-gold/20 text-fintech-gold' : 'text-slate-400'}`}>
                  {t === 'ALL' ? 'Semua' : t === 'INCOME' ? 'Masuk' : 'Keluar'}
                </button>
              ))}
            </div>
            <button onClick={() => { setForm({ ...form, type: activeFilter === 'INCOME' ? 'INCOME' : 'EXPENSE' }); setIsModalOpen(true); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-yellow-600 to-fintech-gold text-fintech-navy font-semibold text-xs">
              <Plus size={14} /> Transaksi Baru
            </button>
          </div>
        }>
        {isLoading ? (
          <div className="py-12 text-center text-slate-500 text-sm flex items-center justify-center gap-2"><Loader2 size={14} className="animate-spin" /> Memuat…</div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-sm">Belum ada transaksi. Tambah yang pertama!</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-widest text-slate-500 border-b border-slate-800">
                  <th className="text-left py-2.5 px-3">Tanggal</th>
                  <th className="text-left py-2.5 px-3">Kategori</th>
                  <th className="text-left py-2.5 px-3">Catatan</th>
                  <th className="text-left py-2.5 px-3">Dompet</th>
                  <th className="text-right py-2.5 px-3">Nominal</th>
                  <th className="py-2.5 px-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id} className="border-b border-slate-800/60 hover:bg-slate-900/30 transition">
                    <td className="py-2.5 px-3 text-slate-500 text-xs">{new Date(t.transactionDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</td>
                    <td className="py-2.5 px-3">
                      <span className="inline-flex items-center gap-1.5">
                        {t.type === 'INCOME' ? <ArrowUpRight size={13} className="text-emerald-400" /> : <ArrowDownLeft size={13} className="text-orange-400" />}
                        {t.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-400 text-xs">
                      {t.description}
                      {t.attachmentUrl && <Paperclip size={11} className="inline ml-1 text-fintech-gold" />}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="text-[10px] px-2 py-0.5 rounded-full border border-slate-800 text-slate-400">{t.wallet?.name}</span>
                    </td>
                    <td className={`py-2.5 px-3 text-right font-semibold ${t.type === 'INCOME' ? 'text-emerald-400' : 'text-slate-200'}`}>
                      {t.type === 'INCOME' ? '+' : '−'} {fmtRp(t.amount)}
                    </td>
                    <td className="py-2.5 px-3">
                      <button onClick={() => deleteTransaction(t.id)} className="p-1 text-slate-600 hover:text-rose-400" title="Hapus">
                        <Trash2 size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/60 z-50 grid place-items-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="glass-panel rounded-2xl p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif-display text-lg text-white">Transaksi Baru</h3>
                <button onClick={() => setIsModalOpen(false)}><X size={16} className="text-slate-400" /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setForm({ ...form, type: 'EXPENSE' })}
                    className={`py-2 rounded-xl text-xs font-medium ${form.type === 'EXPENSE' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40' : 'bg-slate-900/50 border border-slate-800 text-slate-400'}`}>
                    <ArrowDownLeft size={13} className="inline mr-1" /> Pengeluaran
                  </button>
                  <button type="button" onClick={() => setForm({ ...form, type: 'INCOME' })}
                    className={`py-2 rounded-xl text-xs font-medium ${form.type === 'INCOME' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-900/50 border border-slate-800 text-slate-400'}`}>
                    <ArrowUpRight size={13} className="inline mr-1" /> Pemasukan
                  </button>
                </div>
                <Inp placeholder="Nominal (Rp)" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                <Inp placeholder="Kategori (cth. Katering)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                <Inp placeholder="Catatan singkat" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                <select className="w-full px-3 py-2 bg-slate-900/50 border border-slate-800 rounded-xl text-sm text-white outline-none"
                  value={form.walletId} onChange={(e) => setForm({ ...form, walletId: e.target.value })}>
                  {wallets.map((w) => <option key={w.id} value={w.id} className="bg-slate-900">{w.name} · {fmtRpShort(w.balance)}</option>)}
                </select>
                <div className="border border-dashed border-slate-700 bg-slate-900/40 rounded-xl p-3 text-center relative cursor-pointer hover:border-fintech-gold/40 transition">
                  <input type="file" accept="image/*,application/pdf"
                    onChange={(e) => setAttachment(e.target.files[0])}
                    className="absolute inset-0 opacity-0 cursor-pointer" />
                  <div className="text-xs text-slate-500">
                    {attachment ? <span className="text-fintech-gold">{attachment.name}</span> : 'Lampirkan nota (opsional)'}
                  </div>
                </div>
                {err && <div className="text-xs text-rose-400">{err}</div>}
                <button type="submit" disabled={isSubmitting}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-yellow-600 to-fintech-gold text-fintech-navy font-bold disabled:opacity-60 flex items-center justify-center gap-2">
                  {isSubmitting ? <><Loader2 size={13} className="animate-spin" /> Menyimpan…</> : 'Simpan Transaksi'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

const Inp = (p) => (
  <input className="w-full px-3 py-2 bg-slate-900/50 border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-500 outline-none focus:border-fintech-gold/40" {...p} />
);
