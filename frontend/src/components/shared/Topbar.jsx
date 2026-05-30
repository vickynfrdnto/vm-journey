import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bell, Search, LogOut, Heart } from 'lucide-react';
import useAuthStore from '../store/authStore';

const TITLES = {
  '/dashboard/overview': 'Ringkasan Dashboard',
  '/dashboard/analytics': 'Analitik Grafik',
  '/dashboard/health': 'Kesehatan Finansial',
  '/transactions/all': 'Semua Transaksi',
  '/transactions/income': 'Pemasukan',
  '/transactions/expenses': 'Pengeluaran',
  '/goals/wedding': 'Dana Pernikahan',
  '/goals/house': 'Rumah Pertama',
  '/couple/notes': 'Catatan Bersama',
  '/couple/agreements': 'Komitmen Pasangan',
  '/settings': 'Pengaturan',
};

export default function Topbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const title = TITLES[location.pathname] || 'Wedding Journey';

  const handleLogout = async () => { await logout(); navigate('/login'); };

  return (
    <header className="glass-panel border-b border-slate-800 px-6 py-3 flex items-center gap-4 flex-shrink-0">
      <div>
        <div className="text-[10px] uppercase tracking-widest text-slate-500">Selamat datang, {user?.name || 'Tamu'}</div>
        <h2 className="font-serif-display text-lg text-white">{title}</h2>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/50 border border-slate-800 text-xs text-slate-400">
          <Search size={13} /> Cari…
        </div>
        <button className="p-2 rounded-lg bg-slate-900/50 border border-slate-800 hover:border-fintech-gold/40 transition relative" title="Notifikasi">
          <Bell size={15} className="text-slate-300" />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
        </button>
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-900/50 border border-slate-800">
          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-fintech-gold to-emerald-500 flex items-center justify-center text-fintech-navy font-bold text-xs">
            {(user?.name || '?')[0].toUpperCase()}
          </div>
          <div className="leading-tight text-xs">
            <div className="text-slate-200">{user?.name}</div>
            <div className="text-[10px] text-slate-500">{user?.role}</div>
          </div>
        </div>
        <button onClick={handleLogout} className="p-2 rounded-lg bg-slate-900/50 border border-slate-800 hover:bg-red-900/30 hover:border-red-500/30 transition" title="Keluar">
          <LogOut size={15} className="text-slate-300" />
        </button>
      </div>
    </header>
  );
}
