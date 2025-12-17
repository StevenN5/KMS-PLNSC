// src/components/PrivateRoute.js
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const PrivateRoute = ({ children, adminOnly = false }) => {
  const location = useLocation();
  const { user, isAdmin, loading, isAuthenticated } = useAuth();

  const routeCheck = {
    path: location.pathname,
    hasUser: !!user,
    userRole: user?.role,
    adminOnly,
    isAdmin,
    requiresAdmin: adminOnly && !isAdmin,
    loading,
    isAuthenticated,
  };

  console.log('🛡️ PrivateRoute Check:', routeCheck);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-cyan-200 border-t-cyan-600 rounded-full animate-spin mx-auto mb-4" />
            <div className="w-8 h-8 border-4 border-cyan-100 border-t-cyan-400 rounded-full animate-spin absolute top-4 left-1/2 transform -translate-x-1/2" />
          </div>
          <p className="text-gray-600 font-medium">Memverifikasi akses…</p>
          <p className="text-sm text-gray-500 mt-2">Mohon tunggu sebentar</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log('❌ No user, redirecting to login');
    return (
      <Navigate
        to="/login"
        state={{
          from: location,
          message: 'Silakan login untuk mengakses halaman ini',
        }}
        replace
      />
    );
  }

  if (adminOnly && !isAdmin) {
    console.log('🚫 Admin access required, but user is not admin');
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-red-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-2xl border border-red-200 text-center max-w-md w-full mx-auto">
          <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-red-500 text-4xl">⛔</span>
          </div>
          <h2 className="text-xl font-bold text-red-600 mb-2">Akses Ditolak</h2>
          <p className="text-gray-600 mb-4">
            Anda tidak memiliki izin untuk mengakses halaman ini.
          </p>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-2 rounded-lg transition"
          >
            Kembali
          </button>
        </div>
      </div>
    );
  }

  return children;
};

export default PrivateRoute;
