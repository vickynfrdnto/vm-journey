import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Wallet, Target, Heart, Settings, ChevronDown,
} from 'lucide-react';

const menu = [
  {
    title: 'Dashboard',
    icon: <LayoutDashboard size={18} />,
    submenu: [
      { name: 'Ringkasan', path: '/dashboard/overview' },
      { name: 'Analitik Grafik', path: '/dashboard/analytics' },
      { name: 'Kesehatan Finansial', path: '/dashboard/health' },
    ],
  },
  {
    title: 'Transaksi',
    icon: <Wallet size={18} />,
    submenu: [
      { name: 'Semua', path: '/transactions/all' },
      { name: 'Pemasukan', path: '/transactions/income' },
      { name: 'Pengeluaran', path: '/transactions/expenses' },
    ],
  },
  {
    title: 'Target Tabungan',
    icon: <Target size={18} />,
    submenu: [
      { name: 'Semua Target', path: '/goals' },
      { name: 'Dana Pernikahan', path: '/goals/wedding' },
      { name: 'Rumah Pertama', path: '/goals/house' },
    ],
  },
  {
    title: 'Fitur Pasangan',
    icon: <Heart size={18} className="text-pink-400" />,
    submenu: [
      { name: 'Catatan Bersama', path: '/couple/notes' },
      { name: 'Komitmen', path: '/couple/agreements' },
    ],
  },
];

export default function Sidebar() {
  const [openMenus, setOpenMenus] = useState({ Dashboard: true });
  const toggle = (t) => setOpenMenus((p) => ({ ...p, [t]: !p[t] }));

  return (
    <aside className="w-60 h-screen glass-panel border-r border-slate-800 p-4 flex flex-col text-slate-200 flex-shrink-0">
      <div className="py-2 px-2 flex items-center gap-3 border-b border-slate-800/60 pb-5">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-fintech-gold to-yellow-600 grid place-items-center text-fintech-navy font-bold">V</div>
        <div>
          <h1 className="font-semibold text-sm tracking-wide text-gradient-gold">V&amp;M Wedding Journey</h1>
          <p className="text-[10px] text-emerald-400 font-mono tracking-widest">FINTECH PLANNER</p>
        </div>
      </div>

      <nav className="mt-5 space-y-1 flex-1 overflow-y-auto scrollbar-thin">
        {menu.map((m) => (
          <div key={m.title}>
            <button onClick={() => toggle(m.title)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium hover:bg-slate-800/50 text-slate-300 hover:text-white transition">
              <div className="flex items-center gap-3">{m.icon}<span>{m.title}</span></div>
              <ChevronDown size={13} className={`transform transition ${openMenus[m.title] ? 'rotate-180' : ''}`} />
            </button>
            {openMenus[m.title] && (
              <div className="pl-9 space-y-0.5 mt-1">
                {m.submenu.map((s) => (
                  <NavLink key={s.path} to={s.path}
                    className={({ isActive }) =>
                      `block px-3 py-1.5 rounded-md text-xs transition ${isActive ? 'text-fintech-gold font-semibold bg-fintech-gold/10' : 'text-slate-400 hover:text-slate-200'}`}>
                    {s.name}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-800/60 pt-3">
        <NavLink to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${isActive ? 'text-fintech-gold bg-fintech-gold/10' : 'text-slate-400 hover:text-white'}`}>
          <Settings size={16} /> <span>Pengaturan</span>
        </NavLink>
      </div>
    </aside>
  );
}
