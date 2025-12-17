// frontend/src/components/ExamsSection.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useExamActions } from '../hooks/useExam';
import { useAuth } from '../contexts/AuthContext';
import { 
  formatExamDuration, 
  calculateExamStats, 
  formatExamDate, 
  canTakeExam 
} from '../utils/examUtils';

const ExamsSection = () => {
  const { exams, loading, results, fetchExams, fetchUserResults } = useExamActions();
  const { isAdmin } = useAuth(); // FIXED: user removed
  const [activeTab, setActiveTab] = useState('available');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDuration, setFilterDuration] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  // Load on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        await fetchExams();
        await fetchUserResults();
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };
    loadData();
  }, [fetchExams, fetchUserResults]);

  // Filtering
  const filteredExams = React.useMemo(() => {
    if (!Array.isArray(exams)) return [];

    return exams.filter(exam => {
      if (searchTerm.trim()) {
        const text = searchTerm.toLowerCase();
        if (
          !exam.title?.toLowerCase().includes(text) &&
          !exam.description?.toLowerCase().includes(text)
        ) {
          return false;
        }
      }

      if (filterDuration !== 'all') {
        const d = exam.duration || 0;
        if (filterDuration === 'short' && d > 30) return false;
        if (filterDuration === 'medium' && (d <= 30 || d > 60)) return false;
        if (filterDuration === 'long' && d <= 60) return false;
      }

      if (filterStatus !== 'all') {
        const now = new Date();
        const start = new Date(exam.startTime);
        const end = new Date(exam.endTime);

        if (filterStatus === 'active' && !(now >= start && now <= end)) return false;
        if (filterStatus === 'upcoming' && now >= start) return false;
        if (filterStatus === 'ended' && now <= end) return false;
      }

      return true;
    });
  }, [exams, searchTerm, filterDuration, filterStatus]);

  // Available exams
  const availableExams = React.useMemo(() => {
    return filteredExams.filter(exam => {
      const now = new Date();
      const s = new Date(exam.startTime);
      const e = new Date(exam.endTime);
      return exam.isActive !== false && now >= s && now <= e;
    });
  }, [filteredExams]);

  // Stats
  const stats = React.useMemo(() => ({
    totalExams: exams?.length || 0,
    availableExams: availableExams.length,
    ...calculateExamStats(results)
  }), [exams, availableExams, results]);

  const myExamsCount = results.filter(r => r && r.exam).length;

  const clearFilters = () => {
    setSearchTerm('');
    setFilterDuration('all');
    setFilterStatus('all');
  };

  if (loading && exams.length === 0) return <LoadingState />;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <HeaderSection 
          isAdmin={isAdmin} 
          stats={stats} 
        />

        {/* Stats */}
        <StatsSection stats={stats} />

        {/* Filters */}
        <FilterSection
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterDuration={filterDuration}
          setFilterDuration={setFilterDuration}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          clearFilters={clearFilters}
          filteredCount={filteredExams.length}
          totalCount={exams.length}
        />

        {/* Tabs */}
        <TabsSection 
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          availableExamsCount={availableExams.length}
          myExamsCount={myExamsCount}
          isAdmin={isAdmin}
        />

        {/* Content */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6">
            {activeTab === 'available' && (
              <AvailableExamsList exams={availableExams} totalExams={stats.totalExams} isAdmin={isAdmin} />
            )}
            {activeTab === 'myexams' && <MyExamsList results={results} />}
            {activeTab === 'manage' && isAdmin && <ManageExamsList exams={filteredExams} />}
          </div>
        </div>

      </div>
    </div>
  );
};

/* ---------------- SUBCOMPONENTS ---------------- */

const HeaderSection = ({ isAdmin, stats }) => (
  <div className="mb-8">
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Daftar Ujian</h1>
        <p className="text-gray-600 mt-2">Pilih ujian yang tersedia untuk dikerjakan</p>
      </div>

      {isAdmin && (
        <Link
          to="/exams/create"
          className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Buat Ujian Baru</span>
        </Link>
      )}
    </div>
  </div>
);

const StatsSection = ({ stats }) => (
  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
    <StatCard title="Total Ujian" value={stats.totalExams} color="blue" icon="📋" />
    <StatCard title="Tersedia" value={stats.availableExams} color="green" icon="✅" />
    <StatCard title="Selesai" value={stats.completedExams || 0} color="purple" icon="🎯" />
    <StatCard title="Rata-rata Nilai" value={`${stats.averageScore || 0}%`} color="orange" icon="📊" />
  </div>
);

const StatCard = ({ title, value, color, icon }) => {
  const colors = {
    blue: 'bg-blue-50 border-blue-200 text-blue-800',
    green: 'bg-green-50 border-green-200 text-green-800',
    purple: 'bg-purple-50 border-purple-200 text-purple-800',
    orange: 'bg-orange-50 border-orange-200 text-orange-800'
  };

  return (
    <div className={`p-4 rounded-lg border ${colors[color]}`}>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium opacity-80">{title}</h3>
          <p className="text-2xl font-bold mt-1">{value}</p>
        </div>
        <span className="text-2xl">{icon}</span>
      </div>
    </div>
  );
};

const FilterSection = ({
  searchTerm, setSearchTerm,
  filterDuration, setFilterDuration,
  filterStatus, setFilterStatus,
  clearFilters, filteredCount, totalCount
}) => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

      <div>
        <h3 className="text-lg font-semibold text-gray-800">Filter Ujian</h3>
        <p className="text-sm text-gray-600">Menampilkan {filteredCount} dari {totalCount} ujian</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 flex-1 lg:justify-end">
        
        {/* Search */}
        <div className="relative sm:max-w-xs">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari ujian..."
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-cyan-500"
          />
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            🔍
          </div>
        </div>

        {/* Duration */}
        <select
          value={filterDuration}
          onChange={(e) => setFilterDuration(e.target.value)}
          className="px-3 py-2 border rounded-lg focus:ring-cyan-500"
        >
          <option value="all">Semua Durasi</option>
          <option value="short">≤ 30 menit</option>
          <option value="medium">31–60 menit</option>
          <option value="long">&gt; 60 menit</option>
        </select>

        {/* Status */}
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 border rounded-lg focus:ring-cyan-500"
        >
          <option value="all">Semua Status</option>
          <option value="active">Sedang Berlangsung</option>
          <option value="upcoming">Akan Datang</option>
          <option value="ended">Berakhir</option>
        </select>

        {/* Clear Filters */}
        <button
          onClick={clearFilters}
          className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg"
        >
          Hapus Filter
        </button>

      </div>

    </div>
  </div>
);

const TabsSection = ({ activeTab, setActiveTab, availableExamsCount, myExamsCount, isAdmin }) => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
    <nav className="flex space-x-8 px-6">
      <TabButton active={activeTab === 'available'} onClick={() => setActiveTab('available')} label={`Ujian Tersedia (${availableExamsCount})`} />
      <TabButton active={activeTab === 'myexams'} onClick={() => setActiveTab('myexams')} label={`Ujian Saya (${myExamsCount})`} />
      {isAdmin && (
        <TabButton active={activeTab === 'manage'} onClick={() => setActiveTab('manage')} label="Kelola Ujian" />
      )}
    </nav>
  </div>
);

const TabButton = ({ active, onClick, label }) => (
  <button
    onClick={onClick}
    className={`py-4 px-1 border-b-2 font-medium text-sm ${
      active
        ? 'border-cyan-500 text-cyan-600'
        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
    }`}
  >
    {label}
  </button>
);

const LoadingState = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <div className="animate-spin h-12 w-12 border-b-2 border-cyan-600 rounded-full mx-auto mb-4"></div>
      <p className="text-gray-600">Memuat daftar ujian...</p>
    </div>
  </div>
);

const AvailableExamsList = ({ exams, totalExams, isAdmin }) => {
  if (exams.length === 0) {
    return (
      <EmptyState
        title="Tidak ada ujian tersedia saat ini."
        subtitle={`Total ujian dalam sistem: ${totalExams}`}
        icon="📝"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {exams.map(exam => (
        <ExamCard key={exam._id} exam={exam} isAdmin={isAdmin} />
      ))}
    </div>
  );
};

const ExamCard = ({ exam, isAdmin }) => {
  const canTake = canTakeExam(exam);

  return (
    <div className="border rounded-lg p-6 bg-white hover:shadow-md transition">
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-lg">{exam.title}</h3>
        <span className="bg-green-100 text-green-800 px-2 py-1 text-xs rounded-full">
          {exam.totalQuestions || exam.questions?.length || 0} Soal
        </span>
      </div>

      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
        {exam.description || 'Tidak ada deskripsi'}
      </p>

      <ExamDetails exam={exam} />

      <div className="flex space-x-3 mt-4">
        {canTake.canTake ? (
          <Link
            to={`/exams/take/${exam._id}`}
            className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white py-2 rounded-lg text-center"
          >
            Mulai Ujian
          </Link>
        ) : (
          <button
            disabled
            className="flex-1 bg-gray-400 text-white py-2 rounded-lg cursor-not-allowed"
            title={canTake.reason}
          >
            Tidak Tersedia
          </button>
        )}

        {isAdmin && (
          <Link
            to={`/exams/edit/${exam._id}`}
            className="bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg"
          >
            Edit
          </Link>
        )}
      </div>

      {!canTake.canTake && (
        <p className="text-xs text-red-500 mt-2">{canTake.reason}</p>
      )}
    </div>
  );
};

const ExamDetails = ({ exam }) => (
  <div className="space-y-1 text-sm text-gray-500">
    <DetailItem icon="⏱️" text={`Durasi: ${formatExamDuration(exam.duration)}`} />
    <DetailItem icon="🎯" text={`Nilai Kelulusan: ${exam.passingGrade}%`} />
    <DetailItem icon="📅" text={`Mulai: ${formatExamDate(exam.startTime)}`} />
    <DetailItem icon="⏰" text={`Selesai: ${formatExamDate(exam.endTime)}`} />
  </div>
);

const DetailItem = ({ icon, text }) => (
  <div className="flex items-center">
    <span className="mr-2">{icon}</span>
    <span className="text-xs">{text}</span>
  </div>
);

const MyExamsList = ({ results }) => {
  const myExams = results.filter(r => r && r.exam);

  if (myExams.length === 0) {
    return (
      <EmptyState
        title="Anda belum mengikuti ujian apapun."
        icon="📊"
        action={
          <Link to="/exams" className="mt-3 inline-block text-cyan-600 font-medium">
            Lihat Ujian Tersedia
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {myExams.map(attempt => (
        <AttemptCard key={attempt._id} attempt={attempt} />
      ))}
    </div>
  );
};

const AttemptCard = ({ attempt }) => {
  const isPassed = attempt.score >= (attempt.exam?.passingGrade || 70);

  return (
    <div className="border p-6 rounded-lg bg-white">
      <div className="flex justify-between mb-4">
        <h3 className="font-semibold">{attempt.exam?.title}</h3>
        <StatusBadge status={attempt.status} />
      </div>

      <AttemptResult attempt={attempt} isPassed={isPassed} />

      <div className="flex space-x-3">
        <Link
          to={`/exams/take/${attempt.exam?._id}`}
          className="bg-cyan-600 hover:bg-cyan-700 text-white py-2 px-4 rounded-lg"
        >
          {attempt.status === 'completed' ? 'Ulangi Ujian' : 'Lanjutkan Ujian'}
        </Link>

        {attempt.status === 'completed' && (
          <Link
            to={`/exams/review/${attempt._id}`}
            className="bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg"
          >
            Review Jawaban
          </Link>
        )}
      </div>
    </div>
  );
};

const StatusBadge = ({ status }) => (
  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
    status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
  }`}>
    {status === 'completed' ? 'Selesai' : 'Dalam Proses'}
  </span>
);

const AttemptResult = ({ attempt, isPassed }) => (
  <div className="border p-4 rounded-lg bg-gray-50 mb-3">
    <div className="flex justify-between mb-2">
      <span className="text-sm text-gray-600">Hasil</span>
      <span className={`font-semibold text-sm ${isPassed ? 'text-green-600' : 'text-red-600'}`}>
        {attempt.score?.toFixed(1) || 0}%
      </span>
    </div>
    <div className="text-xs text-gray-500">
      <div>Diselesaikan: {attempt.submittedAt ? new Date(attempt.submittedAt).toLocaleDateString('id-ID') : 'Dalam Proses'}</div>
      <div className={`font-medium ${isPassed ? 'text-green-600' : 'text-red-600'}`}>
        {isPassed ? 'LULUS' : 'TIDAK LULUS'}
      </div>
    </div>
  </div>
);

const ManageExamsList = ({ exams }) => {
  if (!exams.length) {
    return (
      <EmptyState
        title="Belum ada ujian yang dibuat."
        subtitle="Buat ujian pertama Anda"
        icon="📋"
        action={
          <Link to="/exams/create" className="bg-green-600 text-white px-6 py-2 rounded-lg">
            Buat Ujian
          </Link>
        }
      />
    );
  }

  return (
    <div className="border rounded-lg overflow-hidden bg-white">
      <div className="p-6 border-b">
        <h3 className="font-semibold text-lg">Kelola Semua Ujian</h3>
        <p className="text-gray-600 text-sm">Total {exams.length} ujian dalam sistem</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <Th>Judul Ujian</Th>
              <Th>Status</Th>
              <Th>Jumlah Soal</Th>
              <Th>Durasi</Th>
              <Th>Aksi</Th>
            </tr>
          </thead>
          <tbody>
            {exams.map(exam => (
              <ExamManageRow key={exam._id} exam={exam} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const Th = ({ children }) => (
  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
    {children}
  </th>
);

const ExamManageRow = ({ exam }) => {
  const { color, text } = getExamStatus(exam);

  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4">
        <div className="font-medium">{exam.title}</div>
        <div className="text-sm text-gray-500 max-w-xs truncate">
          {exam.description}
        </div>
      </td>

      <td className="px-6 py-4">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${color}`}>
          {text}
        </span>
      </td>

      <td className="px-6 py-4 text-gray-500">
        {exam.totalQuestions || exam.questions?.length || 0}
      </td>

      <td className="px-6 py-4 text-gray-500">
        {exam.duration} menit
      </td>

      <td className="px-6 py-4">
        <div className="flex space-x-2">
          <Link to={`/exams/edit/${exam._id}`} className="text-blue-600 hover:text-blue-900">Edit</Link>
          <Link to={`/admin/exams/results/${exam._id}`} className="text-green-600 hover:text-green-900">Hasil</Link>
        </div>
      </td>
    </tr>
  );
};

const EmptyState = ({ title, subtitle, action, icon }) => (
  <div className="text-center py-12">
    <div className="text-4xl mb-4">{icon}</div>
    <h3 className="text-lg font-semibold">{title}</h3>
    {subtitle && <p className="text-gray-500">{subtitle}</p>}
    {action}
  </div>
);

// UTILS
const getExamStatus = (exam) => {
  const now = new Date();
  const start = new Date(exam.startTime);
  const end = new Date(exam.endTime);

  if (now < start) return { color: 'bg-blue-100 text-blue-800', text: 'Akan Datang' };
  if (now > end) return { color: 'bg-gray-100 text-gray-800', text: 'Berakhir' };
  return { color: 'bg-green-100 text-green-800', text: 'Aktif' };
};

export default ExamsSection;
