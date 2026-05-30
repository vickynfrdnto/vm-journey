import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Send, Trash2, Loader2 } from 'lucide-react';
import useFinanceStore from '../../store/financeStore';
import { Panel } from '../../shared/UI';

export default function Notes() {
  const { notes, fetchNotes, addNote, deleteNote } = useFinanceStore();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  const send = async () => {
    if (!text.trim()) return;
    setBusy(true);
    try { await addNote(text); setText(''); } finally { setBusy(false); }
  };

  return (
    <div className="p-6 space-y-5 overflow-y-auto scrollbar-thin h-full">
      <Panel title="Catatan Bersama" subtitle="Pesan & reminder antara Vicky & Marisa" icon={Heart}>
        <div className="flex gap-2 mb-4">
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Tulis catatan untuk pasangan…"
            className="flex-1 px-3 py-2 bg-slate-900/50 border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-500 outline-none focus:border-fintech-gold/40" />
          <button onClick={send} disabled={busy} className="px-4 rounded-xl bg-gradient-to-r from-yellow-600 to-fintech-gold text-fintech-navy font-semibold flex items-center gap-1.5 disabled:opacity-60">
            {busy ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />} Kirim
          </button>
        </div>

        <div className="space-y-2.5">
          {notes.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">Belum ada catatan.</div>
          ) : notes.map((n, i) => (
            <motion.div key={n.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="rounded-xl p-3 bg-slate-900/40 border border-slate-800 group">
              <div className="flex justify-between items-center mb-1">
                <span className="text-fintech-gold text-xs font-semibold">{n.authorName}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-500">{new Date(n.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                  <button onClick={() => deleteNote(n.id)} className="text-slate-700 opacity-0 group-hover:opacity-100 hover:text-rose-400 transition">
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>
              <p className="text-sm text-slate-200">{n.content}</p>
            </motion.div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
