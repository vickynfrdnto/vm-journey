import React, { useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, BarChart3 } from 'lucide-react';
import useFinanceStore from '../../store/financeStore';
import { Panel, fmtRp } from '../../shared/UI';

export default function Analytics() {
  const { dashboardData, fetchDashboard } = useFinanceStore();
  useEffect(() => { if (!dashboardData) fetchDashboard(); }, [dashboardData, fetchDashboard]);
  if (!dashboardData) return <div className="p-6 text-slate-400 text-sm">Memuat…</div>;

  const trend = dashboardData.monthlyTrend.map((m) => ({ ...m, Net: m.Masuk - m.Keluar }));
  const cats = dashboardData.topCategories.slice(0, 8);

  return (
    <div className="p-6 space-y-5 overflow-y-auto scrollbar-thin h-full">
      <Panel title="Tren Cashflow Net" subtitle="6 bulan terakhir" icon={TrendingUp}>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trend} margin={{ left: -10, right: 10 }}>
            <CartesianGrid strokeDasharray="3 4" stroke="rgba(154,167,199,.12)" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: '#9AA7C7', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#9AA7C7', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => v / 1e6 + 'jt'} />
            <Tooltip contentStyle={{ background: 'rgba(10,20,40,.92)', border: '1px solid rgba(212,175,55,.2)', borderRadius: 12 }} formatter={(v) => fmtRp(v)} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Line type="monotone" dataKey="Masuk" stroke="#34D39E" strokeWidth={2.5} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="Keluar" stroke="#D4AF37" strokeWidth={2.5} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="Net" stroke="#6FA8FF" strokeWidth={2.5} dot={{ r: 3 }} strokeDasharray="5 5" />
          </LineChart>
        </ResponsiveContainer>
      </Panel>

      <Panel title="Top Kategori Pengeluaran" subtitle="Bulan berjalan" icon={BarChart3}>
        {cats.length === 0 ? (
          <div className="text-xs text-slate-500 py-8 text-center">Belum ada pengeluaran bulan ini.</div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={cats} layout="vertical" margin={{ left: 80, right: 10 }}>
              <CartesianGrid strokeDasharray="3 4" stroke="rgba(154,167,199,.12)" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#9AA7C7', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => v / 1e6 + 'jt'} />
              <YAxis type="category" dataKey="category" tick={{ fill: '#9AA7C7', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'rgba(10,20,40,.92)', border: '1px solid rgba(212,175,55,.2)', borderRadius: 12 }} formatter={(v) => fmtRp(v)} />
              <Bar dataKey="total" fill="#D4AF37" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Panel>
    </div>
  );
}
