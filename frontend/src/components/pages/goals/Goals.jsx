import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Heart, Home, Plane, Sofa, ShieldCheck, Gem, Target as TIcon, Trash2, Sparkles, X, Loader2, Wallet } from 'lucide-react';
import useFinanceStore from '../../store/financeStore';
import { Panel, fmtRp, fmtRpShort } from '../../shared/UI';

const ICONS = { Gem, Home, Heart, ShieldCheck, Plane, Sofa, Target: TIcon };

export default function Goals({ filterKey }) {
  const { goals, fetchGoals, addGoal, deleteGoal, contributeGoal } = useFinanceStore();
  const [open, setOpen] = useState(false);
  const [contribFor, setContribFor] = useState(null);
  const [form, setForm] = useState({ name: '', target: '', monthly: '', deadline: '', icon: 'Target', color: '#D4AF37' });
  const [contrib, setContrib] = useState('');

  useEffect(() => { fetchGoals(); }, [fetchGoals]);

  const visible = !filterKey ? goals : goals.filter((g) =>
    filterKey === 'wedding' ? g.name.toLowerCase().includes('menikah') :
    filterKey === 'house' ? g.name.toLowerCase().includes('rumah') : true
  );

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.target) return;
    await addGoal({ ...form, target: Number(form.target), monthly: Number(form.monthly) || 0 });
    setForm({ name: '', target: '', monthly: '', deadline: '', icon: 'Target', color: '#D4AF37' });
    setOpen(false);
  };

  const submitContrib = async () => {
    const amt = Number(contrib);
    if (!amt || amt <= 0) return;
    await contributeGoal(contribFor.id, amt);
    setContribFor(null); setContrib('');
  };

  return (
    <div className="p-6 space-y-5 overflow-y-auto scrollbar-thin h-full">
      <div className="flex items-center">
        <div>
          <h2 className="font-serif-display text-xl text-white">Target Tabungan</h2>
          <p className="text-xs text-slate-500">{visible.length} target aktif · total {fmtRpShort(visible.reduce((s, g) => s + Number(g.target), 0))}</p>
        </div>
        <button onClick={() => setOpen(true)}
          className="ml-auto flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-yellow-600 to-fintech-gold text-fintech-navy font-semibold text-xs">
          <Plus size={14} /> Target Baru
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {visible.map((g, i) => {
          const Icon = ICONS[g.icon] || TIcon;
          const pct = Math.round((Number(g.saved) / Number(g.target)) * 100);
          const left = Number(g.target) - Number(g.saved);
          const months = Number(g.monthly) > 0 ? Math.ceil(left / Number(g.monthly)) : '∞';
          return (
            <motion.div key={g.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="glass-panel rounded-2xl p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900/60 border border-slate-800 grid place-items-center">
                  <Icon size={17} style={{ color: g.color }} />
                </div>
                <div>
                  <div className="font-serif-display text-base text-white">{g.name}</div>
                  <div className="text-[10px] text-slate-500">Deadline · {g.deadline || 'Berkelanjutan'}</div>
                </div>
                <button onClick={() => deleteGoal(g.id)} className="ml-auto p-1.5 text-slate-600 hover:text-rose-400" title="Hapus">
                  <Trash2 size={13} />
                </button>
              </div>
              <div className="bar-track my-3"><div className="bar-fill" style={{ width: pct + '%', background: `linear-gradient(90deg, ${g.color}, #34D39E)` }} /></div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Terkumpul</span><b className="text-white">{fmtRpShort(g.saved)}</b>
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span className="text-slate-400">Target</span>
                <span className="text-slate-300">{fmtRpShort(g.target)} · {pct}%</span>
              </div>
              <div className="mt-3 p-2.5 rounded-xl bg-slate-900/40 border border-slate-800 flex gap-2 items-start text-[11px] text-slate-400">
                <Sparkles size={12} className="text-fintech-gold mt-0.5 flex-shrink-0" />
                <span>Dengan {fmtRpShort(g.monthly)}/bln, sisa {fmtRpShort(left)} tercapai ±<b className="text-slate-200">{months} bulan</b>.</span>
              </div>
              <button onClick={() => { setContribFor(g); setContrib(''); }}
                className="w-full mt-3 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-xs text-slate-300 hover:border-fintech-gold/40 flex items-center justify-center gap-1.5">
                <Wallet size={12} /> Tambah Kontribusi
              </button>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 bg-black/60 z-50 grid place-items-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="glass-panel rounded-2xl p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-serif-display text-lg text-white">Target Baru</h3>
                <button onClick={() => setOpen(false)}><X size={16} className="text-slate-400" /></button>
              </div>
              <form onSubmit={submit} className="space-y-3">
                <Inp placeholder="Nama target" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <Inp placeholder="Target nominal (Rp)" type="number" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} />
                <Inp placeholder="Kontribusi per bulan (Rp)" type="number" value={form.monthly} onChange={(e) => setForm({ ...form, monthly: e.target.value })} />
                <Inp placeholder="Deadline" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
                <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-yellow-600 to-fintech-gold text-fintech-navy font-bold">
                  Simpan
                </button>
              </form>
            </motion.div>
          </div>
        )}
        {contribFor && (
          <div className="fixed inset-0 bg-black/60 z-50 grid place-items-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="glass-panel rounded-2xl p-6 w-full max-w-sm">
              <h3 className="font-serif-display text-base text-white mb-1">Tambah kontribusi</h3>
              <p className="text-xs text-slate-400 mb-4">Untuk <b className="text-fintech-gold">{contribFor.name}</b></p>
              <Inp placeholder="Nominal kontribusi" type="number" value={contrib} onChange={(e) => setContrib(e.target.value)} />
              <div className="flex gap-2 mt-3">
                <button onClick={() => setContribFor(null)} className="flex-1 py-2 rounded-xl border border-slate-800 text-slate-300 text-xs">Batal</button>
                <button onClick={submitContrib} className="flex-1 py-2 rounded-xl bg-gradient-to-r from-yellow-600 to-fintech-gold text-fintech-navy font-bold text-xs">Tambah</button>
              </div>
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
