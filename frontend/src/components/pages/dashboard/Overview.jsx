import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  PieChart, Pie, Cell, BarChart, Bar,
} from 'recharts';
import {
  Sparkles, ArrowUpRight, ArrowDownRight, TrendingUp, ShieldCheck,
  Wallet, Heart, CalendarClock, Activity, Gem, Home, Award,
} from 'lucide-react';
import useFinanceStore from '../../store/financeStore';
import { Panel, StatCard, fmtRpShort, fmtRp } from '../../shared/UI';

const CHART_COLORS = ['#D4AF37', '#34D39E', '#6FA8FF', '#F2A65A', '#B388FF', '#5AD1C8'];

function useCountdown(target) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  if (!target) return { d: 0, h: 0, m: 0, s: 0 };
  const diff = Math.max(0, new Date(target).getTime() - now);
  return {
    d: Math.floor(diff / 864e5), h: Math.floor((diff / 36e5) % 24),
    m: Math.floor((diff / 6e4) % 60), s: Math.floor((diff / 1e3) % 60),
  };
}

export default function Overview() {
  const { dashboardData, fetchDashboard, isLoading, error } = useFinanceStore();
  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);
  const cd = useCountdown(dashboardData?.targetWeddingDate);

  if (isLoading && !dashboardData) {
    return <div className="p-6 text-slate-400 text-sm">Memuat dashboard…</div>;
  }
  if (error) {
    return <div className="p-6 text-rose-400 text-sm">⚠ {error}</div>;
  }
  if (!dashboardData) return null;

  const { summary, metrics, insights, goals, wallets, monthlyTrend, topCategories, coupleName, targetWeddingDate } = dashboardData;
  const totalSaved = wallets.reduce((s, w) => s + Number(w.balance), 0);
  const wedding = goals.find((g) => g.name.toLowerCase().includes('menikah')) || goals[0];
  const house = goals.find((g) => g.name.toLowerCase().includes('rumah')) || goals[1];

  const radarData = [
    { subject: 'Saving Rate', A: Math.min(100, parseFloat(metrics.savingRate)) },
    { subject: 'Stabilitas', A: metrics.healthScore },
    { subject: 'Darurat', A: parseFloat(metrics.emergencyReadiness) },
    { subject: 'Kontrol', A: Math.max(0, 100 - parseFloat(metrics.expenseRatio)) },
    { subject: 'Konsistensi', A: 88 },
    { subject: 'Diversifikasi', A: 64 },
  ];
  const pieData = topCategories.slice(0, 6).map((c, i) => ({ name: c.category, value: c.total, c: CHART_COLORS[i] }));

  return (
    <div className="p-6 space-y-5 overflow-y-auto scrollbar-thin h-full">
      {/* HERO */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="glass-panel rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-emerald-500/10 blur-2xl" />
        <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-fintech-gold border border-fintech-gold/20 px-2.5 py-1 rounded-full bg-slate-900/40">
          <Heart size={10} /> {coupleName}
        </span>
        <h1 className="font-serif-display text-3xl md:text-4xl text-white mt-3 leading-tight max-w-xl">
          Building Our <span className="text-gradient-gold">Future</span> Together
        </h1>
        <p className="text-sm text-slate-400 mt-1.5 max-w-md">Setiap rupiah membawa kalian lebih dekat ke hari yang dinanti.</p>

        <div className="flex gap-2 mt-4 flex-wrap">
          {[['Hari', cd.d], ['Jam', cd.h], ['Menit', cd.m], ['Detik', cd.s]].map(([l, n]) => (
            <div key={l} className="glass-panel rounded-xl px-4 py-2.5 min-w-[70px] text-center">
              <div className="font-serif-display text-xl text-fintech-gold">{String(n).padStart(2, '0')}</div>
              <div className="text-[9px] uppercase tracking-widest text-slate-500 mt-0.5">{l}</div>
            </div>
          ))}
          <div className="glass-panel rounded-xl px-4 py-2.5 flex items-center gap-2">
            <CalendarClock size={14} className="text-emerald-400" />
            <span className="text-xs text-slate-300">Akad · {new Date(targetWeddingDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5 max-w-xl">
          {[wedding, house].filter(Boolean).map((g) => {
            const pct = Math.round((Number(g.saved) / Number(g.target)) * 100);
            return (
              <div key={g.id}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-400">{g.name}</span><span className="text-fintech-gold">{pct}%</span>
                </div>
                <div className="bar-track"><div className="bar-fill" style={{ width: pct + '%' }} /></div>
                <div className="text-[10px] text-slate-500 mt-1">{fmtRpShort(g.saved)} / {fmtRpShort(g.target)}</div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* STATS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard icon={Wallet} label="Total Aset Bersama" value={fmtRpShort(totalSaved)} sub="Semua dompet" accent="#D4AF37" />
        <StatCard icon={TrendingUp} label="Pemasukan Bulan Ini" value={fmtRpShort(summary.totalIncome)} sub="Bulan berjalan" trend={6.2} accent="#34D39E" />
        <StatCard icon={ArrowDownRight} label="Pengeluaran Bulan Ini" value={fmtRpShort(summary.totalExpense)} sub="Bulan berjalan" trend={-2.1} accent="#F2A65A" />
        <StatCard icon={Activity} label="Financial Health" value={`${metrics.healthScore} / 100`} sub={metrics.status} accent="#34D39E" />
        <StatCard icon={Gem} label="Saving Rate" value={`${metrics.savingRate}%`} sub="Disisihkan ke tabungan" />
        <StatCard icon={ShieldCheck} label="Dana Darurat" value={`${metrics.emergencyReadiness}%`} sub="Dari ideal 6× expense" accent="#6FA8FF" />
        <StatCard icon={Home} label="Target DP Rumah" value={fmtRpShort(house?.target || 0)} sub={`Tercapai ${Math.round((Number(house?.saved||0)/Number(house?.target||1))*100)}%`} />
        <StatCard icon={Award} label="Cashflow Bersih" value={fmtRpShort(summary.netCashflow)} sub="Income − Expense" accent="#34D39E" />
      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Panel title="Pemasukan vs Pengeluaran" subtitle="6 bulan terakhir" icon={TrendingUp} className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={monthlyTrend} margin={{ left: -10, right: 6 }}>
              <defs>
                <linearGradient id="gIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#34D39E" stopOpacity={0.4} /><stop offset="100%" stopColor="#34D39E" stopOpacity={0} /></linearGradient>
                <linearGradient id="gOut" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#D4AF37" stopOpacity={0.35} /><stop offset="100%" stopColor="#D4AF37" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 4" stroke="rgba(154,167,199,.12)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#9AA7C7', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9AA7C7', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => v / 1e6 + 'jt'} />
              <Tooltip contentStyle={{ background: 'rgba(10,20,40,.92)', border: '1px solid rgba(212,175,55,.2)', borderRadius: 12 }}
                formatter={(v) => fmtRp(v)} />
              <Area type="monotone" dataKey="Masuk" stroke="#34D39E" fill="url(#gIn)" strokeWidth={2.3} />
              <Area type="monotone" dataKey="Keluar" stroke="#D4AF37" fill="url(#gOut)" strokeWidth={2.3} />
            </AreaChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Stabilitas Finansial" subtitle="Skor multidimensi" icon={ShieldCheck}>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData} outerRadius={82}>
              <PolarGrid stroke="rgba(154,167,199,.2)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#9AA7C7', fontSize: 10 }} />
              <PolarRadiusAxis tick={false} axisLine={false} domain={[0, 100]} />
              <Radar dataKey="A" stroke="#D4AF37" fill="#D4AF37" fillOpacity={0.35} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel title="Kategori Pengeluaran" subtitle="Bulan berjalan" icon={Wallet}>
          {pieData.length === 0 ? (
            <div className="text-xs text-slate-500 py-8 text-center">Belum ada pengeluaran bulan ini.</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" innerRadius={50} outerRadius={86} paddingAngle={3} stroke="none">
                    {pieData.map((e, i) => <Cell key={i} fill={e.c} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'rgba(10,20,40,.92)', border: '1px solid rgba(212,175,55,.2)', borderRadius: 12 }}
                    formatter={(v) => fmtRp(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-1.5 mt-2">
                {pieData.map((e) => (
                  <div key={e.name} className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{ background: e.c }} />{e.name}
                  </div>
                ))}
              </div>
            </>
          )}
        </Panel>

        <Panel title="AI Financial Insight" subtitle="Dihasilkan dari pola keuangan kalian" icon={Sparkles}>
          <div className="space-y-2">
            {insights.map((it, i) => {
              const tones = ['#34D39E', '#D4AF37', '#F2A65A', '#6FA8FF'];
              const c = tones[i % tones.length];
              return (
                <div key={i} className="rounded-xl p-3 bg-slate-900/40 border border-slate-800 flex gap-2 items-start"
                  style={{ borderLeftWidth: 3, borderLeftColor: c }}>
                  <Sparkles size={13} style={{ color: c }} className="mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-slate-300 leading-relaxed">{it}</p>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>
    </div>
  );
}
