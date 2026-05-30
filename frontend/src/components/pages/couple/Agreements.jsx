import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Plus, Loader2 } from 'lucide-react';
import useFinanceStore from '../../store/financeStore';
import { Panel } from '../../shared/UI';

export default function Agreements() {
  const { agreements, fetchAgreements, upsertAgreement } = useFinanceStore();
  const [editing, setEditing] = useState({ key: '', value: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => { fetchAgreements(); }, [fetchAgreements]);

  const save = async () => {
    if (!editing.key || !editing.value) return;
    setBusy(true);
    try { await upsertAgreement(editing.key, editing.value); setEditing({ key: '', value: '' }); }
    finally { setBusy(false); }
  };

  return (
    <div className="p-6 space-y-5 overflow-y-auto scrollbar-thin h-full">
      <Panel title="Komitmen Pasangan" subtitle="Aturan finansial yang kalian sepakati bersama" icon={Users}>
        <div className="space-y-1">
          {agreements.map((a, i) => (
            <motion.div key={a.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
              className="flex justify-between items-center py-2.5 border-b border-slate-800/60 last:border-0">
              <span className="text-xs text-slate-400">{a.key}</span>
              <b className="text-sm text-white">{a.value}</b>
            </motion.div>
          ))}
        </div>
      </Panel>

      <Panel title="Tambah / Update Komitmen" icon={Plus}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <input placeholder="Nama komitmen" value={editing.key} onChange={(e) => setEditing({ ...editing, key: e.target.value })}
            className="px-3 py-2 bg-slate-900/50 border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-500 outline-none focus:border-fintech-gold/40" />
          <input placeholder="Isi nilai" value={editing.value} onChange={(e) => setEditing({ ...editing, value: e.target.value })}
            className="px-3 py-2 bg-slate-900/50 border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-500 outline-none focus:border-fintech-gold/40" />
          <button onClick={save} disabled={busy}
            className="py-2 rounded-xl bg-gradient-to-r from-yellow-600 to-fintech-gold text-fintech-navy font-semibold text-sm flex items-center justify-center gap-1.5 disabled:opacity-60">
            {busy ? <Loader2 size={13} className="animate-spin" /> : 'Simpan'}
          </button>
        </div>
      </Panel>
    </div>
  );
}
