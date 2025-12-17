import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const ExamsPage = () => {
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Local function untuk format tanggal
    const formatExamDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Local function untuk validasi akses ujian
    const canTakeExam = (exam) => {
        const now = new Date();
        const startTime = new Date(exam.startTime);
        const endTime = new Date(exam.endTime);
        
        if (now < startTime) {
            return { canTake: false, reason: 'Ujian belum dimulai' };
        }
        
        if (now > endTime) {
            return { canTake: false, reason: 'Ujian sudah berakhir' };
        }
        
        if (!exam.isActive) {
            return { canTake: false, reason: 'Ujian tidak aktif' };
        }
        
        return { canTake: true, reason: '' };
    };

    useEffect(() => {
        fetchExams();
    }, []);

    const fetchExams = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/exams');
            if (data.success) {
                setExams(data.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal memuat daftar ujian');
        } finally {
            setLoading(false);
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

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Memuat daftar ujian...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg max-w-md">
                        <p className="text-lg font-semibold">Error</p>
                        <p className="mt-2">{error}</p>
                        <button 
                            onClick={fetchExams}
                            className="mt-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
                        >
                            Coba Lagi
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Daftar Ujian</h1>
                    <p className="text-gray-600 mt-2">
                        Pilih ujian yang tersedia untuk dikerjakan
                    </p>
                </div>

                {/* Exams Grid */}
                {exams.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                            <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Tidak ada ujian tersedia</h3>
                            <p className="text-gray-500">Saat ini tidak ada ujian yang dapat diikuti.</p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {exams.map((exam) => {
                            const status = getExamStatus(exam);
                            const canTake = canTakeExam(exam);

                            return (
                                <div key={exam._id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                                    <div className="p-6">
                                        <div className="flex items-start justify-between mb-4">
                                            <h3 className="text-lg font-semibold text-gray-900">{exam.title}</h3>
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${status.color}`}>
                                                {status.text}
                                            </span>
                                        </div>
                                        
                                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                            {exam.description || 'Tidak ada deskripsi'}
                                        </p>

                                        <div className="space-y-2 text-sm text-gray-500 mb-4">
                                            <div className="flex justify-between">
                                                <span>Durasi:</span>
                                                <span className="font-medium">{exam.duration} menit</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Nilai Kelulusan:</span>
                                                <span className="font-medium">{exam.passingGrade}%</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Jumlah Soal:</span>
                                                <span className="font-medium">{exam.totalQuestions || exam.questions?.length || 0}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Waktu Mulai:</span>
                                                <span className="font-medium text-xs">{formatExamDate(exam.startTime)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Waktu Selesai:</span>
                                                <span className="font-medium text-xs">{formatExamDate(exam.endTime)}</span>
                                            </div>
                                        </div>

                                        <div className="flex space-x-3">
                                            {canTake.canTake ? (
                                                <Link
                                                    to={`/exams/take/${exam._id}`}
                                                    className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white text-center font-medium py-2 px-4 rounded-lg transition duration-200"
                                                >
                                                    Mulai Ujian
                                                </Link>
                                            ) : (
                                                <button
                                                    disabled
                                                    className="flex-1 bg-gray-400 text-white text-center font-medium py-2 px-4 rounded-lg cursor-not-allowed"
                                                    title={canTake.reason}
                                                >
                                                    Tidak Tersedia
                                                </button>
                                            )}
                                            
                                            <Link
                                                to={`/exams/info/${exam._id}`}
                                                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg transition duration-200"
                                            >
                                                Detail
                                            </Link>
                                        </div>

                                        {!canTake.canTake && (
                                            <p className="text-xs text-red-500 mt-2">{canTake.reason}</p>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ExamsPage;