import React, { useEffect, useState } from 'react';
import { Settings as SetIcon, User, Shield, Download } from 'lucide-react';
import api from '../../lib/axios';
import useAuthStore from '../../store/authStore';
import { Panel } from '../../shared/UI';

export default function Settings() {
  const { user } = useAuthStore();
  const [couple, setCouple] = useState(null);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const [c, l] = await Promise.all([api.get('/couple'), api.get('/auth/security-logs')]);
        setCouple(c.data); setLogs(l.data);
      } catch (e) { console.error(e); }
    })();
  }, []);

  return (
    <div className="p-6 space-y-5 overflow-y-auto scrollbar-thin h-full">
      <Panel title="Profil Pengguna" icon={User}>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <Info label="Nama" value={user?.name} />
          <Info label="Email" value={user?.email} />
          <Info label="Role" value={user?.role} />
          <Info label="ID" value={user?.id?.slice(0, 8) + '…'} />
        </div>
      </Panel>

      {couple && (
        <Panel title="Pasangan" icon={SetIcon}>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Info label="Nama couple" value={couple.name} />
            <Info label="Anniversary" value={new Date(couple.anniversaryDate).toLocaleDateString('id-ID')} />
            <Info label="Target Akad" value={new Date(couple.targetWeddingDate).toLocaleDateString('id-ID')} />
            <Info label="Anggota" value={couple.members.map((m) => m.name).join(', ')} />
          </div>
        </Panel>
      )}

      <Panel title="Log Keamanan" subtitle="20 aktivitas terakhir" icon={Shield}>
        {logs.length === 0 ? (
          <div className="text-xs text-slate-500 py-4 text-center">Belum ada log.</div>
        ) : (
          <div className="space-y-1.5">
            {logs.map((l) => (
              <div key={l.id} className="flex justify-between items-center text-xs py-2 border-b border-slate-800/60 last:border-0">
                <div>
                  <div className="text-slate-200">{l.action.replace(/_/g, ' ')}</div>
                  <div className="text-[10px] text-slate-500 truncate max-w-xs">{l.userAgent}</div>
                </div>
                <span className="text-slate-500 text-[10px]">{new Date(l.timestamp).toLocaleString('id-ID')}</span>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel title="Backup Data" icon={Download}>
        <p className="text-xs text-slate-400 mb-3">Unduh seluruh data couple kalian sebagai file JSON.</p>
        <button onClick={async () => {
          const [c, g, t, n, a] = await Promise.all([
            api.get('/couple'), api.get('/goals'),
            api.get('/finance/transactions'), api.get('/couple/notes'), api.get('/couple/agreements'),
          ]);
          const blob = new Blob([JSON.stringify({ couple: c.data, goals: g.data, transactions: t.data, notes: n.data, agreements: a.data }, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a2 = document.createElement('a'); a2.href = url; a2.download = `wedding-journey-backup-${Date.now()}.json`; a2.click();
          URL.revokeObjectURL(url);
        }} className="px-4 py-2 rounded-xl bg-gradient-to-r from-yellow-600 to-fintech-gold text-fintech-navy font-semibold text-sm flex items-center gap-2">
          <Download size={14} /> Unduh Backup
        </button>
      </Panel>
    </div>
  );
}

const Info = ({ label, value }) => (
  <div className="rounded-xl p-3 bg-slate-900/40 border border-slate-800">
    <div className="text-[10px] uppercase tracking-widest text-slate-500">{label}</div>
    <div className="text-slate-200 text-sm mt-0.5">{value || '—'}</div>
  </div>
);
