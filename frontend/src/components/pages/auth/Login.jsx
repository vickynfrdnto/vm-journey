import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, Loader2, Heart, Sparkles } from 'lucide-react';
import useAuthStore from '../../store/authStore';

export default function Login() {
  const { login, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('vicky@journey.id');
  const [password, setPassword] = useState('password123');

  const submit = async (e) => {
    e.preventDefault();
    clearError();
    const r = await login(email, password);
    if (r.success) navigate('/dashboard/overview');
  };

  return (
    <div className="min-h-screen w-screen grid place-items-center p-4">
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-2xl p-8 w-full max-w-md">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-fintech-gold to-emerald-500 grid place-items-center">
            <Heart size={18} className="text-fintech-navy" />
          </div>
          <div>
            <div className="font-serif-display text-base text-white">Wedding Journey</div>
            <div className="text-[10px] text-slate-500">Vicky &amp; Marisa</div>
          </div>
        </div>
        <h1 className="font-serif-display text-2xl text-white mt-4">Selamat datang kembali</h1>
        <p className="text-xs text-slate-400 mb-5">Masuk untuk melihat progres tabungan bersama.</p>

        <form onSubmit={submit} className="space-y-3">
          <div className="relative">
            <Mail size={14} className="text-slate-500 absolute left-3 top-3" />
            <input type="email" placeholder="Email" value={email} onChange={(e) => { clearError(); setEmail(e.target.value); }}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-900/50 border border-slate-800 rounded-xl text-sm text-white outline-none focus:border-fintech-gold/40" />
          </div>
          <div className="relative">
            <Lock size={14} className="text-slate-500 absolute left-3 top-3" />
            <input type="password" placeholder="Password" value={password} onChange={(e) => { clearError(); setPassword(e.target.value); }}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-900/50 border border-slate-800 rounded-xl text-sm text-white outline-none focus:border-fintech-gold/40" />
          </div>
          {error && <div className="text-xs text-rose-400">{error}</div>}
          <button type="submit" disabled={isLoading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-yellow-600 to-fintech-gold text-fintech-navy font-bold flex items-center justify-center gap-2 disabled:opacity-60">
            {isLoading ? <><Loader2 size={14} className="animate-spin" /> Memproses…</> : 'Masuk'}
          </button>
        </form>
        <p className="text-xs text-slate-400 text-center mt-4">
          Belum punya akun? <Link to="/register" className="text-fintech-gold">Daftar</Link>
        </p>
        <div className="mt-5 p-3 rounded-xl bg-slate-900/40 border border-slate-800 flex gap-2 items-start text-xs text-slate-400">
          <Sparkles size={13} className="text-fintech-gold mt-0.5 flex-shrink-0" />
          <span>Akun demo: <b>vicky@journey.id</b> / <b>password123</b></span>
        </div>
      </motion.div>
    </div>
  );
}
