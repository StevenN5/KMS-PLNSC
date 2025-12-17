import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useExamActions } from '../hooks/useExam';

const ExamListPage = () => {
  const { exams, loading, error, fetchExams } = useExamActions();
  
  const [filteredExams, setFilteredExams] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDuration, setFilterDuration] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Fetch exams on component mount
  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  // Apply filters with improved logic
  const applyFilters = useCallback(() => {
    let filtered = Array.isArray(exams) ? [...exams] : [];

    // Search filter
    if (searchTerm.trim()) {
      const lowerSearchTerm = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(exam =>
        exam.title?.toLowerCase().includes(lowerSearchTerm) ||
        exam.description?.toLowerCase().includes(lowerSearchTerm)
      );
    }

    // Duration filter
    if (filterDuration !== 'all') {
      filtered = filtered.filter(exam => {
        const duration = exam.duration || 0;
        switch (filterDuration) {
          case 'short': return duration <= 30;
          case 'medium': return duration > 30 && duration <= 60;
          case 'long': return duration > 60;
          default: return true;
        }
      });
    }

    // Status filter (based on time)
    if (filterStatus !== 'all') {
      const now = new Date();
      filtered = filtered.filter(exam => {
        const startTime = new Date(exam.startTime);
        const endTime = new Date(exam.endTime);
        
        switch (filterStatus) {
          case 'upcoming': return now < startTime;
          case 'active': return now >= startTime && now <= endTime;
          case 'ended': return now > endTime;
          default: return true;
        }
      });
    }

    setFilteredExams(filtered);
  }, [exams, searchTerm, filterDuration, filterStatus]);

  // Apply filters when dependencies change
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Utility functions
  const formatDuration = (minutes) => {
    if (!minutes || minutes < 0) return 'N/A';
    if (minutes < 60) {
      return `${minutes} menit`;
    } else {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${hours} jam ${mins > 0 ? `${mins} menit` : ''}`;
    }
  };

  const getExamStatus = (exam) => {
    const now = new Date();
    const startTime = new Date(exam.startTime);
    const endTime = new Date(exam.endTime);

    if (now < startTime) {
      return { status: 'upcoming', color: 'bg-blue-100 text-blue-800', text: 'Akan Datang' };
    } else if (now > endTime) {
      return { status: 'ended', color: 'bg-gray-100 text-gray-800', text: 'Berakhir' };
    } else {
      return { status: 'active', color: 'bg-green-100 text-green-800', text: 'Aktif' };
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Calculate statistics
  const totalExams = Array.isArray(exams) ? exams.length : 0;
  const activeExams = Array.isArray(exams) ? exams.filter(exam => {
    const now = new Date();
    const startTime = new Date(exam.startTime);
    const endTime = new Date(exam.endTime);
    return now >= startTime && now <= endTime;
  }).length : 0;
  const filteredExamCount = filteredExams.length;

  // Loading state
  if (loading && exams.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat daftar ujian...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error && exams.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-red-500 text-xl font-semibold mb-4">Error</div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => fetchExams()}
            className="bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-2 rounded-lg transition duration-200"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar Filter */}
        <div className={`
          fixed md:static inset-y-0 left-0 z-40
          w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Filter</h2>
              <button
                onClick={toggleSidebar}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition duration-200"
              >
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Search Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cari Ujian
              </label>
              <div className="relative">
                <svg className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari ujian..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Duration Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Durasi
              </label>
              <select
                value={filterDuration}
                onChange={(e) => setFilterDuration(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              >
                <option value="all">Semua Durasi</option>
                <option value="short">Pendek (&lt;= 30 menit)</option>
                <option value="medium">Sedang (31-60 menit)</option>
                <option value="long">Panjang (&gt; 60 menit)</option>
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              >
                <option value="all">Semua Status</option>
                <option value="active">Sedang Berlangsung</option>
                <option value="upcoming">Akan Datang</option>
                <option value="ended">Berakhir</option>
              </select>
            </div>

            {/* Clear Filters Button */}
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterDuration('all');
                setFilterStatus('all');
              }}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg transition duration-200 font-medium"
            >
              Hapus Filter
            </button>
          </div>
        </div>

        {/* Overlay for mobile */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
            onClick={toggleSidebar}
          />
        )}

        {/* Main Content */}
        <div className="flex-1 p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Daftar Ujian</h1>
              <p className="text-gray-600">Pilih ujian yang tersedia untuk dikerjakan</p>
            </div>
            
            {/* Mobile Filter Toggle */}
            <button
              onClick={toggleSidebar}
              className="md:hidden bg-cyan-600 hover:bg-cyan-700 text-white p-3 rounded-lg transition duration-200"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z" />
              </svg>
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="text-2xl font-bold text-cyan-600">{totalExams}</div>
              <div className="text-sm text-gray-600">Total Ujian</div>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="text-2xl font-bold text-green-600">{activeExams}</div>
              <div className="text-sm text-gray-600">Sedang Berlangsung</div>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="text-2xl font-bold text-blue-600">{filteredExamCount}</div>
              <div className="text-sm text-gray-600">Hasil Filter</div>
            </div>
          </div>

          {/* Exams Grid */}
          {filteredExams.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Tidak ada ujian ditemukan</h3>
              <p className="text-gray-600 mb-4">Coba sesuaikan pencarian atau filter Anda</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilterDuration('all');
                  setFilterStatus('all');
                }}
                className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition duration-200 font-medium"
              >
                Hapus Semua Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredExams.map((exam) => {
                const status = getExamStatus(exam);
                
                return (
                  <div key={exam._id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition duration-200">
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">{exam.title}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
                          {status.text}
                        </span>
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {exam.description || 'Tidak ada deskripsi'}
                      </p>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm text-gray-500">
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Durasi: {formatDuration(exam.duration)}
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          {exam.totalQuestions || exam.questions?.length || 0} Soal
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Nilai Kelulusan: {exam.passingGrade}%
                        </div>
                      </div>

                      <Link
                        to={`/exams/take/${exam._id}`}
                        className={`w-full py-2 px-4 rounded-lg transition duration-200 text-center block font-medium ${
                          status.status === 'active' 
                            ? 'bg-cyan-600 hover:bg-cyan-700 text-white' 
                            : 'bg-gray-400 text-white cursor-not-allowed'
                        }`}
                        title={status.status !== 'active' ? `Ujian ${status.text.toLowerCase()}` : ''}
                      >
                        {status.status === 'active' ? 'Mulai Ujian' : status.text}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExamListPage;