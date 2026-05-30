import React from 'react';
import { motion } from 'framer-motion';

export const Panel = ({ title, subtitle, icon: Icon, right, children, className = '' }) => (
  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
    className={`glass-panel rounded-2xl p-5 ${className}`}>
    {(title || right) && (
      <div className="flex items-center gap-3 mb-4">
        {Icon && <Icon size={17} className="text-fintech-gold" />}
        <div>
          {title && <div className="font-serif-display text-base text-white">{title}</div>}
          {subtitle && <div className="text-[11px] text-slate-500">{subtitle}</div>}
        </div>
        {right && <div className="ml-auto">{right}</div>}
      </div>
    )}
    {children}
  </motion.div>
);

export const StatCard = ({ icon: Icon, label, value, sub, trend, accent = '#D4AF37' }) => (
  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
    className="glass-panel rounded-2xl p-4 relative overflow-hidden">
    <div className="flex justify-between items-start">
      <div className="w-9 h-9 rounded-xl bg-slate-900/60 border border-slate-800 grid place-items-center">
        {Icon && <Icon size={16} style={{ color: accent }} />}
      </div>
      {trend != null && (
        <span className={`text-[10px] px-2 py-0.5 rounded-full border border-slate-800 ${trend >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
          {trend >= 0 ? '+' : ''}{trend}%
        </span>
      )}
    </div>
    <div className="text-xs text-slate-400 mt-3">{label}</div>
    <div className="font-serif-display text-xl text-white mt-1 leading-tight">{value}</div>
    {sub && <div className="text-[10px] text-slate-500 mt-1">{sub}</div>}
  </motion.div>
);

export const EmptyState = ({ title, hint }) => (
  <div className="glass-panel rounded-2xl p-10 text-center">
    <div className="w-14 h-14 rounded-2xl bg-slate-900/60 border border-slate-800 mx-auto grid place-items-center mb-3">
      <span className="text-2xl">✨</span>
    </div>
    <div className="font-serif-display text-lg text-white">{title}</div>
    {hint && <div className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">{hint}</div>}
  </div>
);

export const fmtRp = (n) => 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
export const fmtRpShort = (n) => {
  n = Number(n) || 0;
  if (n >= 1e9) return 'Rp ' + (n / 1e9).toFixed(1) + ' M';
  if (n >= 1e6) return 'Rp ' + (n / 1e6).toFixed(1) + ' jt';
  if (n >= 1e3) return 'Rp ' + (n / 1e3).toFixed(0) + 'rb';
  return 'Rp ' + n;
};
