import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from "../store/authStore.js";

const ProtectedRoute = () => {
  const { token } = useAuthStore();

  // Jika token tidak eksis di state/localStorage, paksa lempar ke halaman login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Jika terautentikasi, render child routes lewat Outlet
  return <Outlet />;
};

export default ProtectedRoute;