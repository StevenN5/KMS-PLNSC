import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiUtils } from '../api/axios';

const ProfilePage = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        name: ''
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    const navigate = useNavigate();

    // User info utility dengan error handling
    const getUserInfo = useCallback(() => {
        try {
            const userInfo = localStorage.getItem('userInfo');
            return userInfo && userInfo !== 'undefined' ? JSON.parse(userInfo) : null;
        } catch (error) {
            console.error('Error parsing userInfo:', error);
            return null;
        }
    }, []);

    // Fetch profile data
    const fetchProfile = useCallback(async () => {
        const userInfo = getUserInfo();
        if (!userInfo) {
            navigate('/login');
            return;
        }

        try {
            setLoading(true);
            const result = await apiUtils.safeGet('/users/profile');
            
            if (result.success) {
                // Handle berbagai struktur response
                const userData = result.data.data || result.data;
                setUser(userData);
                setFormData({
                    username: userData.username || '',
                    email: userData.email || '',
                    name: userData.name || ''
                });
            } else {
                setError('Gagal memuat profil: ' + result.error);
            }
        } catch (err) {
            console.error('❌ Profile fetch error:', err);
            setError('Gagal memuat profil. ' + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    }, [navigate, getUserInfo]);

    // Initial load
    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const result = await apiUtils.safePut('/users/profile', formData);

            if (result.success) {
                // Handle berbagai struktur response
                const updatedUser = result.data.data || result.data.user || result.data;
                
                setUser(updatedUser);
                
                // Update localStorage
                const currentUserInfo = getUserInfo();
                const updatedUserInfo = { 
                    ...currentUserInfo, 
                    ...updatedUser 
                };
                localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));

                setSuccess('Profil berhasil diperbarui!');
                setIsEditing(false);
                
                // Refresh data
                setTimeout(() => {
                    fetchProfile();
                }, 1000);
            } else {
                setError('Gagal memperbarui profil: ' + result.error);
            }

        } catch (err) {
            console.error('❌ Update error:', err);
            setError('Gagal memperbarui profil. ' + (err.response?.data?.message || err.message));
        }
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        // Validasi password
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordError('Password baru tidak cocok!');
            return;
        }

        if (passwordData.newPassword.length < 6) {
            setPasswordError('Password baru harus minimal 6 karakter!');
            return;
        }

        try {
            const payload = {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            };
            
            const result = await apiUtils.safePut('/users/change-password', payload);
            
            if (result.success) {
                setPasswordSuccess('Password berhasil diubah!');
                setPasswordData({ 
                    currentPassword: '', 
                    newPassword: '', 
                    confirmPassword: '' 
                });
            } else {
                setPasswordError('Gagal mengubah password: ' + result.error);
            }

        } catch (err) {
            console.error('❌ Password change error:', err);
            setPasswordError('Gagal mengubah password. ' + (err.response?.data?.message || err.message));
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="bg-gray-100 min-h-screen py-12">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center p-10">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600 mx-auto"></div>
                        <p className="mt-4 text-gray-600">Memuat profil...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gray-100 min-h-screen py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Akun Saya</h1>
                    <p className="text-gray-600 mt-2">Kelola informasi profil Anda</p>
                </div>

                {/* Kartu Profil */}
                <div className="bg-white shadow-lg rounded-2xl overflow-hidden border border-gray-200 mb-8">
                    <div className="p-8">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center space-x-6">
                                <div className="w-20 h-20 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                                    {user?.username?.charAt(0).toUpperCase() || 'U'}
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-800">
                                        {user?.name || user?.username || 'Pengguna'}
                                    </h2>
                                    <p className="text-gray-600 mt-1">{user?.email}</p>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        <span className="inline-block px-3 py-1 text-sm font-semibold text-teal-800 bg-teal-100 rounded-full border border-teal-200">
                                            {user?.role || 'User'}
                                        </span>
                                        {user?.isActive && (
                                            <span className="inline-block px-3 py-1 text-sm font-semibold text-green-800 bg-green-100 rounded-full border border-green-200">
                                                Aktif
                                            </span>
                                        )}
                                        {user?.isApproved && (
                                            <span className="inline-block px-3 py-1 text-sm font-semibold text-blue-800 bg-blue-100 rounded-full border border-blue-200">
                                                Disetujui
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsEditing(!isEditing)}
                                className="mt-4 sm:mt-0 w-full sm:w-auto px-6 py-3 text-sm font-medium text-white bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700 rounded-lg transition duration-200 shadow-md transform hover:scale-105"
                            >
                                {isEditing ? (
                                    <span className="flex items-center">
                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                        Batal
                                    </span>
                                ) : (
                                    <span className="flex items-center">
                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                        Edit Profil
                                    </span>
                                )}
                            </button>
                        </div>

                        {/* Form Edit Profil */}
                        {isEditing && (
                            <form onSubmit={handleProfileUpdate} className="mt-8 border-t border-gray-200 pt-6">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">Edit Informasi Profil</h3>
                                
                                {/* Error & Success Messages */}
                                {error && (
                                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center">
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        {error}
                                    </div>
                                )}
                                {success && (
                                    <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-center">
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        {success}
                                    </div>
                                )}
                                
                                <div className="space-y-4">
                                    <div>
                                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                                            Nama Lengkap
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            id="name"
                                            value={formData.name}
                                            onChange={handleFormChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition duration-200"
                                            placeholder="Masukkan nama lengkap"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                                            Username
                                        </label>
                                        <input
                                            type="text"
                                            name="username"
                                            id="username"
                                            value={formData.username}
                                            onChange={handleFormChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition duration-200"
                                            placeholder="Masukkan username"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            id="email"
                                            value={formData.email}
                                            onChange={handleFormChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition duration-200"
                                            placeholder="Masukkan email"
                                        />
                                    </div>
                                    <div className="flex justify-end space-x-3 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setIsEditing(false)}
                                            className="px-6 py-3 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition duration-200"
                                        >
                                            Batal
                                        </button>
                                        <button
                                            type="submit"
                                            className="px-6 py-3 text-sm font-medium text-white bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700 rounded-lg transition duration-200 transform hover:scale-105"
                                        >
                                            Simpan Perubahan
                                        </button>
                                    </div>
                                </div>
                            </form>
                        )}
                    </div>
                </div>

                {/* Kartu Ganti Password */}
                <div className="bg-white shadow-lg rounded-2xl overflow-hidden border border-gray-200">
                    <div className="p-8">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Ubah Password</h3>
                        
                        {/* Password Error & Success Messages */}
                        {passwordError && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center">
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {passwordError}
                            </div>
                        )}
                        {passwordSuccess && (
                            <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-center">
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {passwordSuccess}
                            </div>
                        )}

                        <form onSubmit={handlePasswordSubmit}>
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-2">
                                        Password Saat Ini
                                    </label>
                                    <input
                                        type="password"
                                        name="currentPassword"
                                        id="currentPassword"
                                        value={passwordData.currentPassword}
                                        onChange={handlePasswordChange}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition duration-200"
                                        placeholder="Masukkan password saat ini"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2">
                                        Password Baru
                                    </label>
                                    <input
                                        type="password"
                                        name="newPassword"
                                        id="newPassword"
                                        value={passwordData.newPassword}
                                        onChange={handlePasswordChange}
                                        required
                                        minLength="6"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition duration-200"
                                        placeholder="Masukkan password baru (minimal 6 karakter)"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                                        Konfirmasi Password Baru
                                    </label>
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        id="confirmPassword"
                                        value={passwordData.confirmPassword}
                                        onChange={handlePasswordChange}
                                        required
                                        minLength="6"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition duration-200"
                                        placeholder="Konfirmasi password baru"
                                    />
                                </div>
                                <div className="flex justify-end pt-4">
                                    <button
                                        type="submit"
                                        className="px-6 py-3 text-sm font-medium text-white bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-800 hover:to-gray-900 rounded-lg transition duration-200 transform hover:scale-105"
                                    >
                                        Ubah Password
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Informasi Tambahan */}
                <div className="mt-8 text-center text-gray-500 text-sm">
                    <p>Terakhir diperbarui: {new Date().toLocaleDateString('id-ID')}</p>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;