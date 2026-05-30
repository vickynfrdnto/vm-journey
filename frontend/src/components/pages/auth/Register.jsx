import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, User, Heart, Calendar, Loader2 } from 'lucide-react';
import useAuthStore from '../../store/authStore';

export default function Register() {
  const { register, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', password: '',
    anniversaryDate: '2024-01-01',
    targetWeddingDate: '2027-05-15',
  });
  const set = (k) => (e) => { clearError(); setForm({ ...form, [k]: e.target.value }); };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || form.password.length < 6) {
      alert('Lengkapi nama, email, dan password (min 6 karakter).'); return;
    }
    const r = await register(form);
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
            <div className="text-[10px] text-slate-500">Mulai perjalanan kalian</div>
          </div>
        </div>
        <h1 className="font-serif-display text-2xl text-white mt-4">Daftarkan pasangan</h1>
        <p className="text-xs text-slate-400 mb-5">Akun pertama akan menjadi Owner & otomatis dibuatkan entitas couple.</p>

        <form onSubmit={submit} className="space-y-3">
          <Field icon={User} placeholder="Nama" value={form.name} onChange={set('name')} />
          <Field icon={Mail} placeholder="Email" type="email" value={form.email} onChange={set('email')} />
          <Field icon={Lock} placeholder="Password (min 6 karakter)" type="password" value={form.password} onChange={set('password')} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-slate-500 ml-1">Tanggal jadian</label>
              <Field icon={Calendar} type="date" value={form.anniversaryDate} onChange={set('anniversaryDate')} />
            </div>
            <div>
              <label className="text-[10px] text-slate-500 ml-1">Target akad</label>
              <Field icon={Calendar} type="date" value={form.targetWeddingDate} onChange={set('targetWeddingDate')} />
            </div>
          </div>
          {error && <div className="text-xs text-rose-400">{error}</div>}
          <button type="submit" disabled={isLoading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-yellow-600 to-fintech-gold text-fintech-navy font-bold flex items-center justify-center gap-2 disabled:opacity-60">
            {isLoading ? <><Loader2 size={14} className="animate-spin" /> Memproses…</> : 'Buat akun'}
          </button>
        </form>
        <p className="text-xs text-slate-400 text-center mt-4">
          Sudah punya akun? <Link to="/login" className="text-fintech-gold">Masuk</Link>
        </p>
      </motion.div>
    </div>
  );
}

const Field = ({ icon: Icon, type = 'text', ...p }) => (
  <div className="relative">
    {Icon && <Icon size={14} className="text-slate-500 absolute left-3 top-3" />}
    <input type={type}
      className="w-full pl-9 pr-3 py-2.5 bg-slate-900/50 border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-500 focus:border-fintech-gold/40 outline-none"
      {...p} />
  </div>
);
