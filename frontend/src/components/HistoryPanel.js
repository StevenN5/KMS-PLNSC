import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { apiUtils } from '../api/axios';
import {
  formatExamDate,
  getResultStatus,
  formatTimeSpent,
} from '../utils/examUtils';
import {
  mockExamHistory,
  mockViewedDocuments,
  mockAllUsersHistory,
  mockAllUsersDocuments,
} from '../utils/mockData';

const ITEMS_PER_PAGE = 6;

/* ======================= REUSABLE PAGINATION ======================= */

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const createPageArray = () => {
    const pages = [];

    if (totalPages <= 7) {
      // Tampilkan semua halaman
      for (let i = 1; i <= totalPages; i += 1) {
        pages.push(i);
      }
      return pages;
    }

    // Banyak halaman → gunakan ellipsis (model 2)
    if (currentPage <= 4) {
      // Dekat awal
      pages.push(1, 2, 3, 4, 5, 'dots', totalPages);
    } else if (currentPage >= totalPages - 3) {
      // Dekat akhir
      pages.push(
        1,
        'dots',
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages
      );
    } else {
      // Di tengah
      pages.push(
        1,
        'dots',
        currentPage - 1,
        currentPage,
        currentPage + 1,
        'dots',
        totalPages
      );
    }

    return pages;
  };

  const pages = createPageArray();

  const handleChange = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    onPageChange(page);
    // Scroll ke atas panel supaya user tidak bingung
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-3">
      <p className="text-xs text-gray-500">
        Halaman <span className="font-semibold">{currentPage}</span> dari{' '}
        <span className="font-semibold">{totalPages}</span>
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => handleChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
            currentPage === 1
              ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
              : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
          }`}
        >
          ‹ Sebelumnya
        </button>

        {pages.map((item, idx) => {
          if (item === 'dots') {
            return (
              <span
                key={`dots-${idx}`}
                className="px-2 text-xs text-gray-400 select-none"
              >
                ...
              </span>
            );
          }

          const pageNumber = item;
          const isActive = pageNumber === currentPage;

          return (
            <button
              key={pageNumber}
              type="button"
              onClick={() => handleChange(pageNumber)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                isActive
                  ? 'bg-cyan-600 text-white border-cyan-600'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {pageNumber}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => handleChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
            currentPage === totalPages
              ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
              : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
          }`}
        >
          Berikutnya ›
        </button>
      </div>
    </div>
  );
};

/* =========================== MAIN PANEL ============================ */

const HistoryPanel = () => {
  const [activeTab, setActiveTab] = useState('exams');

  const [examHistory, setExamHistory] = useState([]);
  const [viewedDocuments, setViewedDocuments] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [usingMockData, setUsingMockData] = useState(false);
  const [dataSource, setDataSource] = useState(''); // 'api' or 'mock'

  // Pagination state
  const [examPage, setExamPage] = useState(1);
  const [documentPage, setDocumentPage] = useState(1);

  const { user, isAdmin } = useAuth();

  const fetchExamHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    setUsingMockData(false);
    setDataSource('');

    try {
      console.log('🔄 Fetching exam history for:', {
        user: user?.username,
        role: user?.role,
        isAdmin,
      });

      const result = await apiUtils.smartHistoryGet(
        'exams',
        isAdmin ? null : user?._id
      );

      if (result.success) {
        const data =
          result.data.data || result.data.attempts || result.data || [];
        setExamHistory(Array.isArray(data) ? data : []);
        setDataSource('api');
        setExamPage(1);
        console.log(
          '✅ Exam history loaded from API:',
          Array.isArray(data) ? data.length : 0,
          'records'
        );
      } else if (result.useFallback) {
        console.log('📋 Using mock data for exam history');
        const mockData = isAdmin ? mockAllUsersHistory : mockExamHistory;
        setExamHistory(mockData);
        setUsingMockData(true);
        setDataSource('mock');
        setExamPage(1);
        setError(
          'Fitur riwayat ujian sedang dalam pengembangan. Menampilkan data contoh.'
        );
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      console.error('Error fetching exam history:', err);

      console.log('📋 Ultimate fallback to mock data');
      const mockData = isAdmin ? mockAllUsersHistory : mockExamHistory;
      setExamHistory(mockData);
      setUsingMockData(true);
      setDataSource('mock');
      setExamPage(1);
      setError(
        'Sistem menggunakan data contoh. Fitur riwayat akan tersedia segera.'
      );
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin]);

  const fetchViewedDocuments = useCallback(async () => {
    setLoading(true);
    setError(null);
    setUsingMockData(false);
    setDataSource('');

    try {
      console.log('🔄 Fetching viewed documents for:', {
        user: user?.username,
        role: user?.role,
        isAdmin,
      });

      const result = await apiUtils.smartHistoryGet(
        'documents',
        isAdmin ? null : user?._id
      );

      if (result.success) {
        const data =
          result.data.data || result.data.documents || result.data || [];
        setViewedDocuments(Array.isArray(data) ? data : []);
        setDataSource('api');
        setDocumentPage(1);
        console.log(
          '✅ Document history loaded from API:',
          Array.isArray(data) ? data.length : 0,
          'records'
        );
      } else if (result.useFallback) {
        console.log('📋 Using mock data for document history');
        const mockData = isAdmin ? mockAllUsersDocuments : mockViewedDocuments;
        setViewedDocuments(mockData);
        setUsingMockData(true);
        setDataSource('mock');
        setDocumentPage(1);
        setError(
          'Fitur riwayat dokumen sedang dalam pengembangan. Menampilkan data contoh.'
        );
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      console.error('Error fetching viewed documents:', err);

      console.log('📋 Ultimate fallback to mock data');
      const mockData = isAdmin ? mockAllUsersDocuments : mockViewedDocuments;
      setViewedDocuments(mockData);
      setUsingMockData(true);
      setDataSource('mock');
      setDocumentPage(1);
      setError(
        'Sistem menggunakan data contoh. Fitur riwayat akan tersedia segera.'
      );
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    if (activeTab === 'exams') {
      fetchExamHistory();
    } else {
      fetchViewedDocuments();
    }
  }, [activeTab, fetchExamHistory, fetchViewedDocuments]);

  const getDocumentIcon = (fileType) => {
    if (!fileType) return '📁';

    const type = fileType.toLowerCase();
    if (type.includes('pdf')) return '📕';
    if (type.includes('word') || type.includes('doc')) return '📄';
    if (
      type.includes('excel') ||
      type.includes('spreadsheet') ||
      type.includes('xls')
    )
      return '📊';
    if (
      type.includes('powerpoint') ||
      type.includes('presentation') ||
      type.includes('ppt')
    )
      return '📑';
    if (
      type.includes('image') ||
      type.includes('jpg') ||
      type.includes('png')
    )
      return '🖼️';
    if (type.includes('video')) return '🎥';
    if (type.includes('text') || type.includes('txt')) return '📝';

    return '📁';
  };

  const formatFileSize = (bytes) => {
    if (!bytes || Number.isNaN(bytes)) return 'N/A';

    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return (
      Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + ' ' + sizes[i]
    );
  };

  const handleRetry = () => {
    if (activeTab === 'exams') {
      fetchExamHistory();
    } else {
      fetchViewedDocuments();
    }
  };

  /* ====================== RENDER EXAM HISTORY ====================== */

  const renderExamHistory = () => {
    if (examHistory.length === 0 && !loading) {
      return (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {isAdmin
              ? 'Belum Ada Riwayat Ujian'
              : 'Belum Ada Riwayat Ujian Anda'}
          </h3>
          <p className="text-gray-500 mb-6">
            {isAdmin
              ? 'Pengguna belum mengerjakan ujian apapun'
              : 'Mulai ujian pertama Anda dan lihat hasilnya di sini'}
          </p>
          {!isAdmin && (
            <Link
              to="/exams"
              className="inline-flex items-center px-6 py-3 bg-cyan-600 text-white font-medium rounded-lg hover:bg-cyan-700 transition-colors shadow-sm"
            >
              Mulai Ujian Pertama
            </Link>
          )}
        </div>
      );
    }

    const total = examHistory.length;
    const totalPages = Math.max(1, Math.ceil(total / ITEMS_PER_PAGE));
    const currentPage = Math.min(examPage, totalPages);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const pageItems = examHistory.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    );

    return (
      <>
        <div className="space-y-6">
          {pageItems.map((attempt) => {
            const resultStatus = getResultStatus(
              attempt.score,
              attempt.exam?.passingGrade || 70
            );
            const userDisplay = isAdmin ? attempt.user : null;

            return (
              <div
                key={attempt._id}
                className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-200 bg-white"
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center">
                        <span className="text-cyan-600 text-lg">📊</span>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900 text-lg leading-tight">
                          {attempt.exam?.title || 'Ujian Tidak Tersedia'}
                        </h3>
                        <p className="text-gray-500 text-sm mt-1">
                          Diselesaikan: {formatExamDate(attempt.submittedAt)}
                        </p>
                        {isAdmin && userDisplay && (
                          <p className="text-sm text-gray-600 mt-1">
                            Oleh:{' '}
                            <span className="font-semibold">
                              {userDisplay.username ||
                                userDisplay.name ||
                                'Unknown User'}
                            </span>
                          </p>
                        )}
                        {usingMockData && (
                          <p className="text-xs text-amber-600 mt-1">
                            ⚠️ Data Contoh
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div
                      className={`px-4 py-2 rounded-full text-sm font-semibold ${resultStatus.bgColor} ${resultStatus.textColor}`}
                    >
                      {resultStatus.status}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-gray-100">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 mb-1">
                      {attempt.score?.toFixed(1) || '0'}%
                    </div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">
                      Skor
                    </p>
                  </div>

                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-900 mb-1">
                      {formatTimeSpent(attempt.timeSpent)}
                    </div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">
                      Waktu
                    </p>
                  </div>

                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-900 mb-1">
                      {attempt.exam?.passingGrade || 70}%
                    </div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">
                      Kelulusan
                    </p>
                  </div>

                  <div className="text-center">
                    <Link
                      to={`/exams/results/${attempt._id}`}
                      className="inline-flex items-center justify-center w-full px-4 py-2 bg-cyan-600 text-white text-sm font-medium rounded-lg hover:bg-cyan-700 transition-colors shadow-sm"
                    >
                      Lihat Detail
                      <span className="ml-2">→</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setExamPage}
        />
      </>
    );
  };

  /* ==================== RENDER DOCUMENT HISTORY ==================== */

  const renderDocumentHistory = () => {
    if (viewedDocuments.length === 0 && !loading) {
      return (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📚</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {isAdmin ? 'Belum Ada Dokumen Dilihat' : 'Belum Ada Dokumen Dilihat'}
          </h3>
          <p className="text-gray-500 mb-6">
            {isAdmin
              ? 'Pengguna belum melihat dokumen apapun'
              : 'Jelajahi repository untuk mulai membaca dokumen'}
          </p>
          {!isAdmin && (
            <Link
              to="/repository"
              className="inline-flex items-center px-6 py-3 bg-cyan-600 text-white font-medium rounded-lg hover:bg-cyan-700 transition-colors shadow-sm"
            >
              Jelajahi Dokumen
            </Link>
          )}
        </div>
      );
    }

    const total = viewedDocuments.length;
    const totalPages = Math.max(1, Math.ceil(total / ITEMS_PER_PAGE));
    const currentPage = Math.min(documentPage, totalPages);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const pageItems = viewedDocuments.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    );

    return (
      <>
        <div className="space-y-6">
          {pageItems.map((activity) => (
            <div
              key={activity._id}
              className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-200 bg-white"
            >
              <div className="flex flex-col lg:flex-row lg:items-start gap-6">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-gradient-to-br from-cyan-100 to-blue-100 rounded-xl flex items-center justify-center shadow-sm">
                    <span className="text-2xl">
                      {getDocumentIcon(activity.document?.fileType)}
                    </span>
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-3">
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 text-lg leading-tight mb-2">
                        {activity.document?.title || 'Dokumen Tidak Tersedia'}
                      </h3>

                      <div className="flex flex-wrap gap-2 mb-3">
                        <span className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
                          🏷️{' '}
                          {activity.document?.category?.name ||
                            'Tidak ada kategori'}
                        </span>
                        <span className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
                          📦 {formatFileSize(activity.document?.fileSize)}
                        </span>
                        {isAdmin && activity.user && (
                          <span className="inline-flex items-center px-3 py-1 bg-cyan-100 text-cyan-700 text-xs font-medium rounded-full">
                            👤 {activity.user.username || 'Unknown User'}
                          </span>
                        )}
                      </div>

                      {activity.document?.description && (
                        <p className="text-gray-600 text-sm leading-relaxed line-clamp-2">
                          {activity.document.description}
                        </p>
                      )}

                      {usingMockData && (
                        <p className="text-xs text-amber-600 mt-2">
                          ⚠️ Data Contoh
                        </p>
                      )}
                    </div>

                    {activity.document?._id && (
                      <div className="flex-shrink-0">
                        <Link
                          to={`/documents/${activity.document._id}`}
                          className="inline-flex items-center px-6 py-3 bg-cyan-600 text-white font-medium rounded-lg hover:bg-cyan-700 transition-colors shadow-sm whitespace-nowrap"
                        >
                          Buka Dokumen
                          <span className="ml-2">→</span>
                        </Link>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center text-xs text-gray-400 pt-3 border-t border-gray-100">
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-cyan-400 rounded-full mr-2" />
                      Terakhir dilihat: {formatExamDate(activity.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setDocumentPage}
        />
      </>
    );
  };

  /* ============================= RENDER UI ============================= */

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      {/* Header with Role Info */}
      <div className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">
              {isAdmin ? 'Riwayat Sistem' : 'Riwayat Saya'}
            </h1>
            <p className="text-cyan-100">
              {isAdmin
                ? 'Monitor seluruh aktivitas pengguna dalam sistem'
                : 'Lihat riwayat ujian dan dokumen yang telah diakses'}
            </p>
          </div>
          <div className="mt-4 sm:mt-0">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2">
              <p className="text-sm font-medium">
                Login sebagai:{' '}
                <span className="font-bold">{user?.username}</span>
              </p>
              <p className="text-xs text-cyan-100">
                Role:{' '}
                <span className="font-semibold">
                  {isAdmin ? 'Administrator' : 'User'}
                </span>
              </p>
              {dataSource && (
                <p className="text-xs text-cyan-100 mt-1">
                  Data:{' '}
                  <span className="font-semibold">
                    {dataSource === 'api' ? 'Live' : 'Contoh'}
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 bg-gray-50">
        <nav className="flex">
          <button
            type="button"
            onClick={() => setActiveTab('exams')}
            className={`flex-1 py-5 px-6 text-center border-b-2 font-semibold text-sm transition-all duration-200 ${
              activeTab === 'exams'
                ? 'border-cyan-500 text-cyan-700 bg-white shadow-sm'
                : 'border-transparent text-gray-600 hover:text-cyan-600 hover:bg-white/50'
            }`}
          >
            <span className="flex items-center justify-center space-x-3">
              <span className="text-lg">📝</span>
              <span>{isAdmin ? 'Semua Ujian' : 'Riwayat Ujian'}</span>
              {examHistory.length > 0 && (
                <span className="bg-cyan-100 text-cyan-700 px-2 py-1 rounded-full text-xs font-medium">
                  {examHistory.length}
                </span>
              )}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('documents')}
            className={`flex-1 py-5 px-6 text-center border-b-2 font-semibold text-sm transition-all duration-200 ${
              activeTab === 'documents'
                ? 'border-cyan-500 text-cyan-700 bg-white shadow-sm'
                : 'border-transparent text-gray-600 hover:text-cyan-600 hover:bg-white/50'
            }`}
          >
            <span className="flex items-center justify-center space-x-3">
              <span className="text-lg">📚</span>
              <span>{isAdmin ? 'Dokumen Dilihat' : 'Dokumen Saya'}</span>
              {viewedDocuments.length > 0 && (
                <span className="bg-cyan-100 text-cyan-700 px-2 py-1 rounded-full text-xs font-medium">
                  {viewedDocuments.length}
                </span>
              )}
            </span>
          </button>
        </nav>
      </div>

      {/* Info Banner for Mock Data */}
      {usingMockData && (
        <div className="bg-amber-50 border-b border-amber-200">
          <div className="px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-amber-600">💡</span>
                <div>
                  <p className="text-amber-800 font-medium">Mode Demonstrasi</p>
                  <p className="text-amber-700 text-sm">
                    {error ||
                      'Menampilkan data contoh. Fitur riwayat akan tersedia segera.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRetry}
                className="bg-amber-100 hover:bg-amber-200 text-amber-800 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Coba Koneksi API
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Content Area */}
      <div className="p-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cyan-500 mb-4" />
            <p className="text-gray-500 text-lg font-medium">
              {activeTab === 'exams'
                ? isAdmin
                  ? 'Memuat semua riwayat ujian...'
                  : 'Memuat riwayat ujian Anda...'
                : isAdmin
                ? 'Memuat semua dokumen dilihat...'
                : 'Memuat dokumen Anda...'}
            </p>
            <p className="text-gray-400 text-sm mt-2">
              {usingMockData ? 'Menggunakan data contoh...' : 'Menghubungi server...'}
            </p>
          </div>
        ) : activeTab === 'exams' ? (
          renderExamHistory()
        ) : (
          renderDocumentHistory()
        )}
      </div>
    </div>
  );
};

export default HistoryPanel;
