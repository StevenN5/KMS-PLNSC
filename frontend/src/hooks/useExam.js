import { useState, useCallback } from 'react';
import api from '../api/axios';

export const useExamActions = () => {
  const [state, setState] = useState({
    exams: [],
    currentExam: null,
    currentAttempt: null,
    userAnswers: {},
    timeLeft: 0,
    loading: false,
    error: null,
    results: [],
    history: [],
    documentHistory: []
  });

  const setLoading = (loading) => setState(prev => ({ ...prev, loading }));
  const setError = (error) => setState(prev => ({ ...prev, error, loading: false }));
  const clearError = () => setState(prev => ({ ...prev, error: null }));

  // ==================== EXAM MANAGEMENT ====================

  const fetchExams = useCallback(async (params = {}) => {
    setLoading(true);
    clearError();
    
    try {
      const { data } = await api.get('/exams', { params });
      if (data.success) {
        setState(prev => ({ ...prev, exams: data.data }));
        return data;
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal memuat daftar ujian';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchExam = useCallback(async (examId) => {
    setLoading(true);
    clearError();
    
    try {
      const { data } = await api.get(`/exams/${examId}`);
      if (data.success) {
        setState(prev => ({ ...prev, currentExam: data.data }));
        return data.data;
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal memuat data ujian';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // ==================== EXAM ATTEMPTS ====================

  const startExamAttempt = useCallback(async (examId) => {
    setLoading(true);
    clearError();
    
    try {
      const { data } = await api.post(`/exams/${examId}/start`);
      if (data.success) {
        const existingAnswers = data.data.answers?.reduce((acc, ans) => {
          acc[ans.questionId] = ans.answer;
          return acc;
        }, {}) || {};

        setState(prev => ({
          ...prev,
          currentAttempt: data.data,
          timeLeft: data.data.timeLeft,
          userAnswers: existingAnswers
        }));
        
        return data.data;
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal memulai ujian';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const submitExamAnswers = useCallback(async (attemptId, answers) => {
    setLoading(true);
    clearError();
    
    try {
      const { data } = await api.post(`/exams/attempts/${attemptId}/submit`, { answers });
      if (data.success) {
        setState(prev => ({ ...prev, currentAttempt: data.data }));
        return data.data;
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal submit ujian';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAttempt = useCallback(async (attemptId) => {
    setLoading(true);
    clearError();
    
    try {
      console.log('🔄 Fetching attempt for review:', attemptId);
      const { data } = await api.get(`/exams/attempts/${attemptId}`);
      
      if (data.success) {
        console.log('✅ Attempt data received:', data.data);
        setState(prev => ({
          ...prev,
          currentAttempt: data.data,
          currentExam: data.data.exam
        }));
        return data.data;
      } else {
        throw new Error(data.message || 'Gagal mengambil data attempt');
      }
    } catch (error) {
      console.error('❌ Error in fetchAttempt:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Gagal memuat data attempt';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // ==================== HISTORY & RESULTS ====================

  const fetchUserResults = useCallback(async () => {
    setLoading(true);
    clearError();
    
    try {
      const { data } = await api.get('/exams/results');
      if (data.success) {
        setState(prev => ({ ...prev, results: data.data }));
        return data;
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal memuat hasil ujian';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchExamHistory = useCallback(async () => {
    setLoading(true);
    clearError();
    
    try {
      const { data } = await api.get('/exams/attempts/history');
      if (data.success) {
        setState(prev => ({ ...prev, history: data.data }));
        return data;
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal memuat riwayat ujian';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDocumentHistory = useCallback(async () => {
    setLoading(true);
    clearError();
    
    try {
      const { data } = await api.get('/documents/history');
      if (data.success) {
        setState(prev => ({ ...prev, documentHistory: data.data }));
        return data;
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal memuat riwayat dokumen';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // ==================== ADMIN FUNCTIONS ====================

  const createExam = useCallback(async (examData) => {
    setLoading(true);
    clearError();
    
    try {
      const { data } = await api.post('/exams/admin/create', examData);
      if (data.success) {
        await fetchExams();
        return data.data;
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal membuat ujian';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [fetchExams]);

  const updateExam = useCallback(async (examId, examData) => {
    setLoading(true);
    clearError();
    
    try {
      const { data } = await api.put(`/exams/admin/${examId}`, examData);
      if (data.success) {
        await fetchExams();
        return data.data;
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal mengupdate ujian';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [fetchExams]);

  const deleteExam = useCallback(async (examId) => {
    setLoading(true);
    clearError();
    
    try {
      const { data } = await api.delete(`/exams/admin/${examId}`);
      if (data.success) {
        await fetchExams();
        return data.message;
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal menghapus ujian';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [fetchExams]);

  // ==================== UTILITY FUNCTIONS ====================

  const updateTimeLeft = useCallback((timeLeft) => {
    setState(prev => ({ ...prev, timeLeft }));
  }, []);

  const updateAnswer = useCallback((questionId, answer) => {
    setState(prev => ({
      ...prev,
      userAnswers: {
        ...prev.userAnswers,
        [questionId]: answer
      }
    }));
  }, []);

  const clearCurrentExam = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentExam: null,
      currentAttempt: null,
      userAnswers: {},
      timeLeft: 0
    }));
  }, []);

  // ==================== RETURN VALUES ====================

  return {
    // State
    exams: state.exams,
    currentExam: state.currentExam,
    currentAttempt: state.currentAttempt,
    userAnswers: state.userAnswers,
    timeLeft: state.timeLeft,
    loading: state.loading,
    error: state.error,
    results: state.results,
    history: state.history,
    documentHistory: state.documentHistory,
    
    // Exam Management
    fetchExams,
    fetchExam,
    
    // Exam Attempts
    startExamAttempt,
    submitExamAnswers,
    fetchAttempt,
    
    // History & Results
    fetchUserResults,
    fetchExamHistory,
    fetchDocumentHistory,
    
    // Admin Functions
    createExam,
    updateExam,
    deleteExam,
    
    // Utility Functions
    updateTimeLeft,
    updateAnswer,
    clearCurrentExam,
    clearError
  };
};