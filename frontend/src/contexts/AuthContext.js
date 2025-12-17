// src/contexts/AuthContext.js
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';

const STORAGE_KEYS = {
  USER: 'userInfo',
  TOKEN: 'token',
};

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  // Deteksi admin dari role / flag
  const checkAdminStatus = useCallback((userInfo) => {
    if (!userInfo || !userInfo.role) {
      console.log('🔍 Admin Check: no user role');
      return false;
    }

    const adminRoles = ['admin', 'administrator', 'superadmin', 'super administrator'];
    const role = String(userInfo.role).toLowerCase().trim();

    const result =
      adminRoles.includes(role) ||
      userInfo.isAdmin === true ||
      userInfo.permissions?.includes('admin') ||
      userInfo.permissions?.includes('create_exam');

    console.log('🔍 Admin Check Result:', {
      role: userInfo.role,
      normalized: role,
      result,
    });

    return result;
  }, []);

  // Bersihkan auth + storage
  const clearAuthData = useCallback(() => {
    setUser(null);
    setIsAdmin(false);
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
  }, []);

  // Init dari localStorage
  const initializeAuth = useCallback(() => {
    try {
      setLoading(true);
      console.log('🔄 AuthProvider initializing...');

      const userInfoStr = localStorage.getItem(STORAGE_KEYS.USER);
      const token = localStorage.getItem(STORAGE_KEYS.TOKEN);

      const stateDebug = {
        hasToken: !!token,
        hasUserInfo: !!userInfoStr,
        userInfoLength: userInfoStr?.length || 0,
      };
      console.log('📋 Auth State Check:', stateDebug);

      if (!token || !userInfoStr || userInfoStr === 'undefined' || userInfoStr === 'null') {
        console.log('❌ No valid credentials found.');
        setUser(null);
        setIsAdmin(false);
      } else {
        try {
          const parsed = JSON.parse(userInfoStr);
          console.log('✅ Parsed userInfo:', {
            username: parsed.username,
            email: parsed.email,
            role: parsed.role,
          });

          setUser(parsed);
          const admin = checkAdminStatus(parsed);
          setIsAdmin(admin);

          console.log('🎯 Auth Initialization Complete:', {
            username: parsed.username,
            role: parsed.role,
            isAdmin: admin,
          });
        } catch (parseErr) {
          console.error('❌ Error parsing userInfo:', parseErr);
          clearAuthData();
        }
      }
    } catch (err) {
      console.error('❌ AuthProvider Initialization Error:', err);
      clearAuthData();
    } finally {
      setLoading(false);
      setInitialized(true);
      console.log('🏁 AuthProvider initialization complete');
    }
  }, [checkAdminStatus, clearAuthData]);

  // Jalankan init sekali, dan sync antar-tab
  useEffect(() => {
    initializeAuth();

    const handleStorageChange = (e) => {
      if (e.key === STORAGE_KEYS.USER || e.key === STORAGE_KEYS.TOKEN) {
        console.log('📦 Storage changed, reinitializing auth:', e.key);
        initializeAuth();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [initializeAuth]);

  // Login: simpan user + token
  const login = useCallback(
    (userData, token) => {
      console.log('🔐 AuthContext login called:', {
        hasUser: !!userData,
        hasToken: !!token,
        role: userData?.role,
      });

      if (!userData || !token) {
        console.error('❌ Login failed: missing user or token');
        return;
      }

      try {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
        localStorage.setItem(STORAGE_KEYS.TOKEN, token);

        setUser(userData);
        const admin = checkAdminStatus(userData);
        setIsAdmin(admin);

        console.log('✅ Login stored:', {
          username: userData.username,
          email: userData.email,
          role: userData.role,
          isAdmin: admin,
        });
      } catch (err) {
        console.error('❌ Login storage error:', err);
      }
    },
    [checkAdminStatus]
  );

  // Logout manual
  const logout = useCallback(() => {
    console.log('🚪 AuthContext logout');
    clearAuthData();
  }, [clearAuthData]);

  // Update user info (misal edit profile)
  const updateUser = useCallback(
    (updatedUser) => {
      if (!updatedUser) return;

      console.log('🔄 AuthContext updateUser:', {
        oldUsername: user?.username,
        newUsername: updatedUser.username,
        oldRole: user?.role,
        newRole: updatedUser.role,
      });

      try {
        setUser(updatedUser);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
        setIsAdmin(checkAdminStatus(updatedUser));
      } catch (err) {
        console.error('❌ User update storage error:', err);
      }
    },
    [user, checkAdminStatus]
  );

  const value = {
    // state
    user,
    isAdmin,
    loading,
    initialized,

    // computed
    isAuthenticated: !!user,
    userRole: user?.role,
    userName: user?.username,
    userEmail: user?.email,

    // actions
    login,
    logout,
    updateUser,
    checkAdminStatus,
    initializeAuth,
  };

  // Sambil init, tampilkan splash screen
  if (loading && !initialized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative mb-4">
            <div className="w-16 h-16 border-4 border-cyan-200 border-t-cyan-600 rounded-full animate-spin mx-auto" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="w-8 h-8 border-4 border-cyan-100 border-t-cyan-400 rounded-full animate-spin" />
            </div>
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-1">
            Initializing Application
          </h3>
          <p className="text-gray-500 text-sm">Setting up your secure session…</p>
        </div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
