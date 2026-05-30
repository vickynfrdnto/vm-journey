import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/shared/Sidebar';
import Topbar from './components/shared/Topbar';
import ProtectedRoute from './components/shared/ProtectedRoute';

import Login from './components/pages/auth/Login';
import Register from './components/pages/auth/Register';

import Overview from './components/pages/dashboard/Overview';
import Analytics from './components/pages/dashboard/Analytics';
import Health from './components/pages/dashboard/Health';

import Transactions from './components/pages/finance/Transactions';

import Goals from './components/pages/goals/Goals';

import Notes from './components/pages/couple/Notes';
import Agreements from './components/pages/couple/Agreements';

import Settings from './components/pages/settings/Settings';

function Layout({ children }) {
  return (
    <div className="flex h-screen w-screen overflow-hidden select-none">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-hidden">{children}</div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard/overview" element={<Layout><Overview /></Layout>} />
          <Route path="/dashboard/analytics" element={<Layout><Analytics /></Layout>} />
          <Route path="/dashboard/health" element={<Layout><Health /></Layout>} />

          <Route path="/transactions/all" element={<Layout><Transactions filterType="ALL" /></Layout>} />
          <Route path="/transactions/income" element={<Layout><Transactions filterType="INCOME" /></Layout>} />
          <Route path="/transactions/expenses" element={<Layout><Transactions filterType="EXPENSE" /></Layout>} />

          <Route path="/goals" element={<Layout><Goals /></Layout>} />
          <Route path="/goals/wedding" element={<Layout><Goals filterKey="wedding" /></Layout>} />
          <Route path="/goals/house" element={<Layout><Goals filterKey="house" /></Layout>} />

          <Route path="/couple/notes" element={<Layout><Notes /></Layout>} />
          <Route path="/couple/agreements" element={<Layout><Agreements /></Layout>} />

          <Route path="/settings" element={<Layout><Settings /></Layout>} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard/overview" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
