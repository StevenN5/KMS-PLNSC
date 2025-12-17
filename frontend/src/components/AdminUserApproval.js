import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const AdminUserApproval = () => {
    const [pendingUsers, setPendingUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);

    const fetchPendingUsers = async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/pending-users');
            setPendingUsers(response.data.data || []);
        } catch (error) {
            console.error('Error fetching pending users:', error);
            alert('Failed to load pending users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingUsers();
    }, []);

    const handleApprove = async (userId) => {
        try {
            setActionLoading(userId);
            await api.put(`/admin/users/${userId}/approve`);
            
            setPendingUsers(prev => prev.filter(user => user._id !== userId));
            alert('User approved successfully!');
        } catch (error) {
            console.error('Error approving user:', error);
            alert('Failed to approve user');
        } finally {
            setActionLoading(null);
        }
    };

    const handleReject = async (userId) => {
        if (!window.confirm('Are you sure you want to reject this user? This action cannot be undone.')) {
            return;
        }

        try {
            setActionLoading(userId);
            await api.delete(`/admin/users/${userId}/reject`);
            
            setPendingUsers(prev => prev.filter(user => user._id !== userId));
            alert('User rejected successfully!');
        } catch (error) {
            console.error('Error rejecting user:', error);
            alert('Failed to reject user');
        } finally {
            setActionLoading(null);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="bg-white rounded-lg shadow-lg p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading pending users...</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow-lg">
            <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-800">
                    User Approval Management
                </h2>
                <p className="text-gray-600 text-sm mt-1">
                    {pendingUsers.length} user(s) waiting for approval
                </p>
            </div>

            <div className="p-6">
                {pendingUsers.length === 0 ? (
                    <div className="text-center py-8">
                        <div className="text-green-500 text-6xl mb-4">✅</div>
                        <h3 className="text-lg font-medium text-gray-800 mb-2">
                            No Pending Approvals
                        </h3>
                        <p className="text-gray-600">
                            All users have been approved. Check back later for new registrations.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {pendingUsers.map((user) => (
                            <div
                                key={user._id}
                                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                                            {user.username?.charAt(0).toUpperCase() || 'U'}
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-gray-800">
                                                {user.username}
                                            </h4>
                                            <p className="text-gray-600 text-sm">
                                                {user.email}
                                            </p>
                                            <p className="text-gray-500 text-xs mt-1">
                                                Registered: {formatDate(user.createdAt)}
                                            </p>
                                            {user.role && (
                                                <span className="inline-block mt-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full capitalize">
                                                    {user.role}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center space-x-3">
                                        <button
                                            onClick={() => handleApprove(user._id)}
                                            disabled={actionLoading === user._id}
                                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {actionLoading === user._id ? 'Approving...' : 'Approve'}
                                        </button>
                                        <button
                                            onClick={() => handleReject(user._id)}
                                            disabled={actionLoading === user._id}
                                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {actionLoading === user._id ? 'Rejecting...' : 'Reject'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminUserApproval;