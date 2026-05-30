import React, { useEffect } from 'react';
import { Activity, ShieldCheck, Heart, TrendingUp, AlertCircle } from 'lucide-react';
import useFinanceStore from '../../store/financeStore';
import { Panel, StatCard } from '../../shared/UI';

export default function Health() {
  const { dashboardData, fetchDashboard } = useFinanceStore();
  useEffect(() => { if (!dashboardData) fetchDashboard(); }, [dashboardData, fetchDashboard]);
  if (!dashboardData) return <div className="p-6 text-slate-400 text-sm">Memuat…</div>;

  const { metrics, insights } = dashboardData;
  const score = metrics.healthScore;
  const dim = [
    { label: 'Saving Rate', value: parseFloat(metrics.savingRate), suffix: '%', good: 'Sangat baik', desc: 'Bagian penghasilan yang berhasil disisihkan tiap bulan.' },
    { label: 'Expense Ratio', value: parseFloat(metrics.expenseRatio), suffix: '%', good: 'Sehat', desc: 'Persentase penghasilan yang habis untuk pengeluaran.' },
    { label: 'Emergency Readiness', value: parseFloat(metrics.emergencyReadiness), suffix: '%', good: 'Cukup', desc: 'Seberapa siap dana darurat menutupi 6× pengeluaran bulanan.' },
  ];

  return (
    <div className="p-6 space-y-5 overflow-y-auto scrollbar-thin h-full">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <StatCard icon={Activity} label="Skor Kesehatan" value={`${score} / 100`} sub={metrics.status} accent="#34D39E" />
        <StatCard icon={TrendingUp} label="Saving Rate" value={`${metrics.savingRate}%`} sub="Target ideal 30%" />
        <StatCard icon={ShieldCheck} label="Dana Darurat" value={`${metrics.emergencyReadiness}%`} sub="Dari ideal 6× expense" accent="#6FA8FF" />
        <StatCard icon={Heart} label="Expense Ratio" value={`${metrics.expenseRatio}%`} sub="Lebih rendah lebih baik" accent="#F2A65A" />
      </div>

      <Panel title="Detail Dimensi Kesehatan" icon={Activity}>
        <div className="space-y-4">
          {dim.map((d) => (
            <div key={d.label}>
              <div className="flex justify-between text-xs mb-1.5">
                <div>
                  <div className="text-slate-200">{d.label}</div>
                  <div className="text-[10px] text-slate-500">{d.desc}</div>
                </div>
                <span className="text-fintech-gold font-serif-display">{d.value}{d.suffix}</span>
              </div>
              <div className="bar-track"><div className="bar-fill" style={{ width: Math.min(100, d.value) + '%' }} /></div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Rekomendasi AI" icon={AlertCircle}>
        <div className="space-y-2">
          {insights.map((it, i) => (
            <div key={i} className="rounded-xl p-3 bg-slate-900/40 border border-slate-800 text-xs text-slate-300 leading-relaxed">
              {it}
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
