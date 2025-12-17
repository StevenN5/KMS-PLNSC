// src/pages/AdminDashboardPage.js
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

// Import komponen exam admin yang sudah kamu punya
import AdminExamsTab from '../components/admin/AdminExamsTab';
import AdminAttemptsTab from '../components/admin/AdminAttemptsTab';

// ==================== SUB-COMPONENTS ====================

// ------ STATISTICS TAB ------
const StatisticsTab = ({ stats, activityStats }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center">
        <div className="p-3 bg-blue-100 rounded-lg mr-4">
          <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-medium text-gray-500">Total Users</h3>
          <p className="mt-1 text-3xl font-bold text-gray-900">{stats.users}</p>
        </div>
      </div>
    </div>

    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center">
        <div className="p-3 bg-green-100 rounded-lg mr-4">
          <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-medium text-gray-500">Total Documents</h3>
          <p className="mt-1 text-3xl font-bold text-gray-900">{stats.documents}</p>
        </div>
      </div>
    </div>

    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center">
        <div className="p-3 bg-purple-100 rounded-lg mr-4">
          <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-medium text-gray-500">Total Categories</h3>
          <p className="mt-1 text-3xl font-bold text-gray-900">{stats.categories}</p>
        </div>
      </div>
    </div>

    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center">
        <div className="p-3 bg-cyan-100 rounded-lg mr-4">
          <svg className="w-6 h-6 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-medium text-gray-500">Recent Activities</h3>
          <p className="mt-1 text-3xl font-bold text-cyan-600">
            {activityStats?.recentActivities || 0}
          </p>
          <p className="text-sm text-gray-500">Last 7 days</p>
        </div>
      </div>
    </div>
  </div>
);

// ------ ACTIVITY TAB ------
const ActivityTab = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadActivities = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await api.get('/activities/admin/all?limit=20');

      const activitiesData = data.data || data.activities || [];
      setActivities(Array.isArray(activitiesData) ? activitiesData : []);
    } catch (err) {
      console.error('Error loading activities:', err);
      setError('Failed to load activities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();
  }, []);

  const getActivityIcon = (actionType) => {
    const icons = {
      upload: '📤',
      download: '📥',
      view: '👁️',
      delete: '🗑️',
      update: '✏️',
      create: '➕',
      login: '🔐',
      default: '📝',
    };
    if (actionType?.includes('upload')) return icons.upload;
    if (actionType?.includes('download')) return icons.download;
    if (actionType?.includes('view')) return icons.view;
    if (actionType?.includes('delete')) return icons.delete;
    if (actionType?.includes('update')) return icons.update;
    if (actionType?.includes('create')) return icons.create;
    if (actionType?.includes('login')) return icons.login;
    return icons.default;
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading activities...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="text-center py-8 text-red-500">
          <svg className="w-12 h-12 mx-auto mb-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
          <p className="text-lg font-medium mb-4">{error}</p>
          <button
            type="button"
            onClick={loadActivities}
            className="bg-cyan-600 text-white px-6 py-2 rounded-lg hover:bg-cyan-700 transition duration-200"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-800">Recent User Activities</h2>
        <button
          type="button"
          onClick={loadActivities}
          className="bg-cyan-600 text-white px-4 py-2 rounded-lg hover:bg-cyan-700 transition duration-200 flex items-center"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Refresh
        </button>
      </div>

      {activities.length > 0 ? (
        <div className="space-y-4">
          {activities.map((activity, index) => (
            <div
              key={activity._id || index}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition duration-200"
            >
              <div className="flex items-center space-x-4">
                <div className="text-2xl">{getActivityIcon(activity.action)}</div>
                <div>
                  <p className="font-semibold text-gray-800">
                    {activity.user?.username || 'Unknown User'}
                  </p>
                  <p className="text-gray-600">
                    {activity.action} - {activity.document || 'Unknown Document'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {activity.createdAt ? new Date(activity.createdAt).toLocaleString() : 'Unknown date'}
                  </p>
                </div>
              </div>
              {activity.category && (
                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                  {activity.category}
                </span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
            />
          </svg>
          <p className="text-lg">No activities recorded yet.</p>
          <p className="text-sm">User activities will appear here once the system is used.</p>
        </div>
      )}
    </div>
  );
};

// ------ USERS TAB ------
const UsersTab = ({ users, adminId, onDelete, onToggleStatus, onToggleApproval }) => (
  <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-xl font-semibold text-gray-800">User Management</h2>
      <div className="text-sm text-gray-500">
        Total: {users?.length || 0} users
      </div>
    </div>

    <table className="min-w-full divide-y divide-gray-200">
      <thead className="bg-gray-50">
        <tr>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Approval</th>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
        </tr>
      </thead>

      <tbody className="bg-white divide-y divide-gray-200">
        {(users || []).map((user) => (
          <tr
            key={user._id}
            className={!user.isActive ? 'bg-gray-50 opacity-50' : 'hover:bg-gray-50'}
          >
            <td className="px-6 py-4 whitespace-nowrap">
              <div className="flex items-center">
                <div className="h-10 w-10 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                  {user.username?.charAt(0).toUpperCase()}
                </div>
                <div className="ml-4">
                  <div className="text-sm font-medium text-gray-900">
                    {user.username}
                    {user._id === adminId && (
                      <span className="ml-2 text-xs bg-cyan-100 text-cyan-800 px-2 py-1 rounded-full">
                        You
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-500">
                    Joined {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
                  </div>
                </div>
              </div>
            </td>

            <td className="px-6 py-4 text-sm text-gray-500">{user.email}</td>

            <td className="px-6 py-4">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  user.role === 'admin'
                    ? 'bg-purple-100 text-purple-800'
                    : user.role === 'moderator'
                    ? 'bg-orange-100 text-orange-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {user.role}
              </span>
            </td>

            <td className="px-6 py-4 text-sm">
              {user.role === 'admin' || user.role === 'moderator' ? (
                <span className="text-xs text-gray-500 italic">Auto-approved</span>
              ) : user.isApproved ? (
                <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs">
                  Approved
                </span>
              ) : (
                <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs">
                  Pending
                </span>
              )}
            </td>

            <td className="px-6 py-4">
              {user.isActive ? (
                <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs">
                  Active
                </span>
              ) : (
                <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs">
                  Inactive
                </span>
              )}
            </td>

            <td className="px-6 py-4 text-right space-x-2">
              {user._id !== adminId ? (
                <>
                  {user.role === 'user' && (
                    <button
                      type="button"
                      onClick={() => onToggleApproval(user._id, user.isApproved)}
                      className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-xs"
                    >
                      {user.isApproved ? 'Revoke' : 'Approve'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleStatus(user._id)}
                    className="px-3 py-1 bg-orange-100 text-orange-700 rounded text-xs"
                  >
                    {user.isActive ? 'Deactivate' : 'Activate'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(user._id)}
                    className="px-3 py-1 bg-red-100 text-red-700 rounded text-xs"
                  >
                    Delete
                  </button>
                </>
              ) : (
                <span className="text-gray-400 text-xs italic">No actions available</span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// ------ CATEGORIES TAB ------
const CategoriesTab = ({
  categories,
  onAdd,
  onDelete,
  newCategoryName,
  setNewCategoryName,
}) => {
  const [adding, setAdding] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    setAdding(true);
    try {
      await onAdd(e);
      setNewCategoryName('');
    } catch (error) {
      console.error('Error adding category:', error);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* ----- ADD CATEGORY ----- */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
          <span className="mr-2">➕</span> Add New Category
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Category Name *</label>
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              required
              className="w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-cyan-500"
              placeholder="Example: Finance, Marketing..."
            />
          </div>

          <button
            type="submit"
            disabled={adding || !newCategoryName.trim()}
            className="w-full bg-cyan-600 text-white py-3 rounded-lg hover:bg-cyan-700 disabled:bg-gray-400"
          >
            {adding ? 'Adding...' : 'Add Category'}
          </button>
        </form>
      </div>

      {/* ----- CATEGORY LIST ----- */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
          <span className="mr-2">📁</span> Existing Categories
        </h2>

        {categories.length > 0 ? (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="p-4 border rounded-lg flex justify-between items-center hover:bg-gray-50"
              >
                <div>
                  <h3 className="font-semibold">{cat.name}</h3>
                  <p className="text-sm text-gray-500">
                    {cat.createdAt ? new Date(cat.createdAt).toLocaleDateString() : 'Unknown'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onDelete(cat._id)}
                  className="text-red-500 hover:text-red-700 p-2 rounded-lg"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No categories available.</p>
        )}
      </div>
    </div>
  );
};

// ------ UPLOAD TAB ------
const UploadTab = ({ categories, onUploadSuccess }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [categoryId, setCategoryId] = useState('');
  const [msg, setMsg] = useState('');
  const [uploading, setUploading] = useState(false);

  const submitHandler = async (e) => {
    e.preventDefault();

    if (!file || !categoryId) {
      setMsg('Please choose file and category.');
      return;
    }

    setUploading(true);
    setMsg('');

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('document', file);
    formData.append('categoryId', categoryId);

    try {
      const res = await api.post('/documents/upload', formData);

      if (res.data.success) {
        setMsg('Upload successful!');
        setTitle('');
        setDescription('');
        setFile(null);
        setCategoryId('');
        onUploadSuccess();
      }
    } catch (err) {
      console.error(err);
      setMsg('Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Upload Document</h2>

      {msg && (
        <div
          className={`p-3 mb-4 rounded-lg ${
            msg.includes('successful')
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-700'
          }`}
        >
          {msg}
        </div>
      )}

      <form onSubmit={submitHandler} className="space-y-4">
        <div>
          <label className="block font-medium mb-1">Title *</label>
          <input
            className="w-full border p-3 rounded-lg"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block font-medium mb-1">Description</label>
          <textarea
            className="w-full border p-3 rounded-lg"
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div>
          <label className="block font-medium mb-1">Category *</label>
          <select
            className="w-full border p-3 rounded-lg"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Choose category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-medium mb-1">Choose File *</label>
          <input
            type="file"
            required
            onChange={(e) => setFile(e.target.files[0])}
          />
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="w-full bg-cyan-600 text-white py-3 rounded-lg hover:bg-cyan-700"
        >
          {uploading ? 'Uploading...' : 'Upload Document'}
        </button>
      </form>
    </div>
  );
};

// ------ EXAMS MANAGEMENT TAB (OPTION 2) ------
const ExamsManagementTab = () => {
  const [subTab, setSubTab] = useState('exams'); // 'exams' | 'attempts' | 'grade'

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      {/* Sub-tab header */}
      <div className="flex flex-wrap items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Exams Management</h2>
          <p className="text-gray-500 text-sm">
            Manage exams, review attempts, and grade essay answers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mt-4 md:mt-0">
          <button
            type="button"
            onClick={() => setSubTab('exams')}
            className={`px-4 py-2 rounded-full text-sm font-medium border ${
              subTab === 'exams'
                ? 'bg-cyan-600 text-white border-cyan-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            📝 Manage Exams
          </button>
          <button
            type="button"
            onClick={() => setSubTab('attempts')}
            className={`px-4 py-2 rounded-full text-sm font-medium border ${
              subTab === 'attempts'
                ? 'bg-cyan-600 text-white border-cyan-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            📂 Review Attempts
          </button>
          <button
            type="button"
            onClick={() => setSubTab('grade')}
            className={`px-4 py-2 rounded-full text-sm font-medium border ${
              subTab === 'grade'
                ? 'bg-cyan-600 text-white border-cyan-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            ✏️ Grade Essay
          </button>
        </div>
      </div>

      {/* Sub-tab content */}
      <div className="mt-4">
        {subTab === 'exams' && (
          <div>
            {/* Pakai komponen yang sudah kamu buat */}
            <AdminExamsTab />
          </div>
        )}

        {subTab === 'attempts' && (
          <div>
            <AdminAttemptsTab />
          </div>
        )}

        {subTab === 'grade' && (
          <div className="space-y-4">
            <div className="p-4 bg-cyan-50 border border-cyan-200 rounded-lg">
              <h3 className="font-semibold text-cyan-800 mb-1">How to Grade Essay</h3>
              <p className="text-sm text-cyan-900">
                Untuk memberikan nilai essay:
              </p>
              <ol className="list-decimal list-inside text-sm text-cyan-900 mt-1 space-y-1">
                <li>Buka sub-tab <strong>Review Attempts</strong>.</li>
                <li>Pilih attempt yang ingin kamu nilai, klik tombol <strong>Grade Essay</strong>.</li>
                <li>Halaman <code>/admin/attempts/:attemptId/grade</code> akan terbuka (komponen <code>AdminGradeEssayPage</code>).</li>
                <li>Masukkan nilai essay per soal, lalu simpan.</li>
              </ol>
            </div>

            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700">
              <p className="mb-2">
                Untuk mempermudah, kamu bisa langsung lompat ke tab <strong>Review Attempts</strong> dari sini:
              </p>
              <button
                type="button"
                onClick={() => setSubTab('attempts')}
                className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700"
              >
                Buka Review Attempts
              </button>
            </div>

            <div className="text-xs text-gray-500">
              <p>
                <strong>Catatan:</strong> Halaman Grade Essay detail tetap ditangani oleh route{' '}
                <code>/admin/attempts/:attemptId/grade</code> sesuai konfigurasi di <code>App.js</code>,
                menggunakan komponen <code>AdminGradeEssayPage</code>.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================
// ===================== MAIN PAGE ============================
// ============================================================

const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('stats');

  const [stats, setStats] = useState({ users: 0, documents: 0, categories: 0 });
  const [activityStats, setActivityStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [adminId, setAdminId] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('userInfo'));
      if (!userData || userData.role !== 'admin') {
        navigate('/login');
        return;
      }

      setAdminId(userData._id);
      setLoading(true);

      const [usersRes, docsRes, catsRes, actStatsRes] = await Promise.all([
        api.get('/users'),
        api.get('/documents'),
        api.get('/categories'),
        api.get('/activities/admin/stats'),
      ]);

      const usersData = usersRes.data.data || usersRes.data || [];
      const docsData = docsRes.data.data || docsRes.data || [];
      const catsData = catsRes.data.data || [];

      setUsers(usersData);
      setCategories(catsData);
      setStats({
        users: usersData.length,
        documents: docsData.length,
        categories: catsData.length,
      });
      setActivityStats(actStatsRes.data);
    } catch (err) {
      console.error(err);
      navigate('/login');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    await api.post('/categories', { name: newCategoryName });
    setNewCategoryName('');
    fetchData();
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete category?')) return;

    await api.delete(`/categories/${id}`);
    fetchData();
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Delete user?')) {
      await api.delete(`/users/${id}`);
      fetchData();
    }
  };

  const handleToggleStatus = async (id) => {
    await api.put(`/users/${id}/toggle-status`);
    fetchData();
  };

  const handleToggleApproval = async (id) => {
    await api.put(`/users/${id}/approval`);
    fetchData();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-b-2 border-cyan-600 rounded-full mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard…</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'stats', label: 'Statistics', icon: '📊' },
    { id: 'activity', label: 'Activity Monitoring', icon: '👁️' },
    { id: 'users', label: 'Manage Users', icon: '👥' },
    { id: 'categories', label: 'Manage Categories', icon: '📁' },
    { id: 'upload', label: 'Upload Document', icon: '📤' },
    { id: 'exams', label: 'Exams Management', icon: '📝' }, // <-- TAB BARU
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto pt-24 pb-10 px-4">
        {/* Header */}
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-gray-600 mb-6">Manage your document repository system</p>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
          <nav className="flex overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-6 border-b-2 font-medium text-sm flex items-center ${
                  activeTab === tab.id
                    ? 'border-cyan-500 text-cyan-600 bg-cyan-50'
                    : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span> {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        {activeTab === 'stats' && <StatisticsTab stats={stats} activityStats={activityStats} />}
        {activeTab === 'activity' && <ActivityTab />}
        {activeTab === 'users' && (
          <UsersTab
            users={users}
            adminId={adminId}
            onDelete={handleDeleteUser}
            onToggleStatus={handleToggleStatus}
            onToggleApproval={handleToggleApproval}
          />
        )}
        {activeTab === 'categories' && (
          <CategoriesTab
            categories={categories}
            onAdd={handleAddCategory}
            onDelete={handleDeleteCategory}
            newCategoryName={newCategoryName}
            setNewCategoryName={setNewCategoryName}
          />
        )}
        {activeTab === 'upload' && (
          <UploadTab
            categories={categories}
            onUploadSuccess={fetchData}
          />
        )}
        {activeTab === 'exams' && <ExamsManagementTab />}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
