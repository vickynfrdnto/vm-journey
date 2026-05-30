# Vicky & Marisa — Wedding Journey

Aplikasi financial planning untuk pasangan. **Tanpa SQL, tanpa Docker, tanpa Postgres** — backend pakai database file JSON sederhana yang otomatis tersimpan ke disk. Cukup Node.js.

## Stack

- **Backend**: Express (CommonJS) + JWT + bcrypt + multer + file DB JSON (`data/db.json`)
- **Frontend**: Vite + React 19 + Tailwind + Zustand + react-router + framer-motion + recharts

## Jalan di lokal (2 terminal)

### Terminal 1 — Backend
```bash
cd backend
npm install
npm run dev
```
Jalan di `http://localhost:5000`. File DB otomatis dibuat di `backend/data/db.json` saat pertama kali jalan. Cek `http://localhost:5000/api/health` untuk verifikasi.

### Terminal 2 — Frontend
```bash
cd frontend
npm install
npm run dev
```
Buka `http://localhost:5173`. Vite proxy otomatis meneruskan `/api/*` ke backend di port 5000.

### Login demo
- **vicky@journey.id** / `password123`
- **marisa@journey.id** / `password123`

Atau klik **Daftar** untuk bikin akun couple baru.

## Reset data
Hapus file `backend/data/db.json`, restart backend — seed data otomatis dibuat ulang.

---

## Deploy ke Production

### Backend (pilih salah satu)

**Render.com (paling mudah, free tier ada)**
1. Buat akun di [render.com](https://render.com)
2. New → **Web Service** → connect repo GitHub
3. Root directory: `backend`, build: `npm install`, start: `npm start`
4. Environment vars:
   - `JWT_SECRET` = string acak panjang (minimal 32 karakter, **WAJIB ganti**)
   - `CLIENT_URL` = URL frontend Vercel/Netlify nanti
   - `NODE_ENV` = `production`
5. ⚠ **Catatan disk Render**: free tier menggunakan disk ephemeral — `db.json` akan hilang saat instance restart. Untuk persistence beneran, tambahkan **Persistent Disk** add-on ($1/bulan) lalu set env `DB_FILE=/var/data/db.json` dan mount disk ke `/var/data`.

**Railway.app**
1. New Project → Deploy from repo → pilih folder `backend`
2. Tambah Volume → mount ke `/app/data`
3. Environment vars sama seperti di atas, tambah `DB_FILE=/app/data/db.json`

**Fly.io**
```bash
cd backend
flyctl launch
flyctl volumes create wedding_data --size 1
# edit fly.toml: tambah [[mounts]] source="wedding_data" destination="/data"
flyctl secrets set JWT_SECRET=... CLIENT_URL=... DB_FILE=/data/db.json
flyctl deploy
```

### Frontend (Vercel — paling mudah)
1. Push repo ke GitHub
2. Import di [vercel.com](https://vercel.com), root dir: `frontend`
3. Framework: Vite (auto-detect), build: `npm run build`, output: `dist`
4. Environment var: `VITE_API_URL` = URL backend (mis. `https://wedding-api.onrender.com/api`)
5. Deploy. Selesai.

Frontend juga jalan di **Netlify** dengan setting yang sama persis.

---

## Struktur Folder

```
vicky-marisa-finance/
├── backend/
│   ├── src/
│   │   ├── app.js                    # Express entry
│   │   ├── config/db.js              # File DB + auto-seed
│   │   ├── middleware/{auth,upload}.js
│   │   ├── services/financialEngine.js
│   │   ├── controllers/              # auth, dashboard, finance, goal, couple
│   │   └── routes/api.js
│   ├── data/                         # db.json (auto-generated)
│   ├── uploads/attachments/          # multer upload destination
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.jsx                   # routes
    │   ├── index.css                 # Tailwind + design tokens
    │   └── components/
    │       ├── lib/axios.js
    │       ├── store/{auth,finance}Store.js   # Zustand
    │       ├── shared/{Sidebar,Topbar,UI,ProtectedRoute}.jsx
    │       └── pages/
    │           ├── auth/{Login,Register}.jsx
    │           ├── dashboard/{Overview,Analytics,Health}.jsx
    │           ├── finance/Transactions.jsx
    │           ├── goals/Goals.jsx
    │           ├── couple/{Notes,Agreements}.jsx
    │           └── settings/Settings.jsx
    ├── vite.config.js                # proxy /api -> :5000
    └── package.json
```

## API Endpoints

| Method | Path | Auth | Keterangan |
|---|---|---|---|
| POST | `/api/auth/register` | – | Daftar couple + owner |
| POST | `/api/auth/login` | – | Login, return JWT |
| GET  | `/api/auth/me` | ✓ | User saat ini |
| POST | `/api/auth/logout` | ✓ | Catat audit log |
| GET  | `/api/auth/security-logs` | ✓ | 20 log terakhir |
| GET  | `/api/dashboard/overview` | ✓ | Agregasi + insights + 6-bulan trend |
| GET  | `/api/finance/wallets` | ✓ | Dompet couple |
| GET/POST/DELETE | `/api/finance/transactions[/:id]` | ✓ | Transaksi (+ multer upload) |
| GET/POST/PATCH/DELETE | `/api/goals[/:id]` | ✓ | CRUD goals |
| POST | `/api/goals/:id/contribute` | ✓ | Tambah saved |
| GET/PATCH | `/api/couple` | ✓ | Profil couple |
| GET/POST/DELETE | `/api/couple/notes[/:id]` | ✓ | Catatan bersama |
| GET/PUT | `/api/couple/agreements` | ✓ | Komitmen |
| GET | `/api/health` | – | Healthcheck untuk deploy |

## Yang berfungsi penuh (data benar-benar tersimpan)
✓ Login / register / logout dengan JWT  
✓ Dashboard agregasi income/expense bulan berjalan + 6-bulan trend + financial health score  
✓ Goals CRUD + kontribusi  
✓ Transactions CRUD + saldo dompet auto-update + upload nota  
✓ Catatan bersama  
✓ Komitmen pasangan  
✓ Backup data (download JSON dari halaman Settings)  
✓ Audit log keamanan
