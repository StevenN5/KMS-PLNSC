import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useExamActions } from '../hooks/useExam';
import Timer from '../components/exam/Timer';
import QuestionForm from '../components/exam/QuestionForm';
import QuestionNavigator from '../components/exam/QuestionNavigator';

const TakeExamPage = () => {
  const { id: examId } = useParams();
  const navigate = useNavigate();

  const {
    currentAttempt,
    userAnswers,
    timeLeft,
    loading,
    error,
    fetchExam,
    startExamAttempt,
    submitExamAnswers,
    updateAnswer,
    clearCurrentExam
  } = useExamActions();

  const [localCurrentExam, setLocalCurrentExam] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  // Local function untuk menghitung progress
  const calculateProgress = (questions, answers) => {
    const answered = Object.keys(answers).length;
    const total = questions.length;
    return {
      answered,
      total,
      percentage: total > 0 ? Math.round((answered / total) * 100) : 0
    };
  };

  // Initialize exam
  useEffect(() => {
    const initializeExam = async () => {
      try {
        console.log(`🔄 Initializing exam: ${examId}`);
        
        const examData = await fetchExam(examId);
        setLocalCurrentExam(examData);
        await startExamAttempt(examId);

      } catch (err) {
        console.error('❌ Error initializing exam:', err);
        navigate('/exams');
      }
    };

    initializeExam();

    return () => {
      clearCurrentExam();
    };
  }, [examId, navigate, clearCurrentExam, fetchExam, startExamAttempt]);

  // Handle exam submission
  const handleSubmitExam = useCallback(async () => {
    if (isSubmitting || !currentAttempt || !localCurrentExam) return;

    setIsSubmitting(true);
    try {
      const finalAnswers = Object.keys(userAnswers).map(questionId => ({
        questionId: questionId,
        answer: userAnswers[questionId]
      }));

      console.log(`📤 Submitting ${finalAnswers.length} answers`);
      const result = await submitExamAnswers(currentAttempt._id, finalAnswers);
      
      console.log('✅ Exam submitted successfully');
      navigate(`/exams/results/${result._id}`);

    } catch (err) {
      console.error('❌ Error submitting exam:', err);
      alert(`Gagal submit ujian: ${err.message}`);
      setIsSubmitting(false);
    }
  }, [isSubmitting, currentAttempt, localCurrentExam, userAnswers, submitExamAnswers, navigate]);

  // Handle time up
  const handleTimeUp = useCallback(() => {
    alert("⏰ Waktu habis! Jawaban Anda akan dikirim secara otomatis.");
    handleSubmitExam();
  }, [handleSubmitExam]);

  // Navigation handlers
  const nextQuestion = () => {
    if (localCurrentExam && localCurrentExam.questions.length > 0 && 
        currentQuestionIndex < localCurrentExam.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleQuestionSelect = (index) => {
    setCurrentQuestionIndex(index);
  };

  // ==================== RENDER STATES ====================

  // Loading state
  if (loading || !localCurrentExam || !currentAttempt) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600 mx-auto mb-4"></div>
          <p className="text-gray-700 font-medium">Mempersiapkan ujian...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center p-8 bg-white rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error Memuat Ujian</h2>
          <p className="text-gray-700 mb-6">{error}</p>
          <button
            onClick={() => navigate('/exams')}
            className="bg-cyan-600 text-white px-6 py-2 rounded-lg hover:bg-cyan-700"
          >
            Kembali ke Daftar Ujian
          </button>
        </div>
      </div>
    );
  }

  // Guard for empty questions
  if (!localCurrentExam.questions || localCurrentExam.questions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center p-8 bg-white rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Ujian Tidak Valid</h2>
          <p className="text-gray-700 mb-6">Ujian ini tidak memiliki soal.</p>
          <button
            onClick={() => navigate('/exams')}
            className="bg-cyan-600 text-white px-6 py-2 rounded-lg hover:bg-cyan-700"
          >
            Kembali ke Daftar Ujian
          </button>
        </div>
      </div>
    );
  }

  // Current question and progress
  const currentQuestion = localCurrentExam.questions[currentQuestionIndex];
  const progress = calculateProgress(localCurrentExam.questions, userAnswers);

  // ==================== MAIN RENDER ====================

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{localCurrentExam.title}</h1>
              <p className="text-gray-600">
                Soal {currentQuestionIndex + 1} dari {localCurrentExam.questions.length}
              </p>
            </div>
            <Timer 
              initialTime={timeLeft} 
              onTimeUp={handleTimeUp}
              isActive={!isSubmitting}
            />
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">Progress</span>
              <span className="text-sm text-gray-600">
                {progress.answered} / {progress.total} ({progress.percentage}%)
              </span>
            </div>
            <div className="bg-gray-200 rounded-full h-2.5">
              <div 
                className="bg-cyan-600 h-2.5 rounded-full transition-all duration-300" 
                style={{ width: `${progress.percentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Exam Content */}
        <div className="flex flex-col lg:flex-row">
          {/* Main Content */}
          <div className="flex-1 p-6">
            <QuestionForm
              question={currentQuestion}
              questionNumber={currentQuestionIndex + 1}
              currentAnswer={userAnswers[currentQuestion._id]}
              onAnswerChange={updateAnswer} 
              isReview={false}
            />
          </div>

          {/* Sidebar */}
          <div className="w-full lg:w-80 bg-gray-50 p-6 border-l border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Navigasi Soal</h3>
            <QuestionNavigator
              questions={localCurrentExam.questions}
              currentQuestionIndex={currentQuestionIndex}
              userAnswers={userAnswers}
              onQuestionSelect={handleQuestionSelect}
              isReview={false}
            />
            
            <div className="mt-6 border-t border-gray-200 pt-6">
              <div className="flex justify-between mb-4">
                <button
                  onClick={prevQuestion}
                  disabled={currentQuestionIndex === 0}
                  className="bg-white border border-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Sebelumnya
                </button>
                <button
                  onClick={nextQuestion}
                  disabled={currentQuestionIndex === localCurrentExam.questions.length - 1}
                  className="bg-white border border-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Selanjutnya
                </button>
              </div>

              <button
                onClick={() => setShowSubmitModal(true)}
                disabled={isSubmitting}
                className="w-full bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold transition-colors"
              >
                {isSubmitting ? 'Mengirim...' : 'Kirim Jawaban'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <SubmitModal
          progress={progress}
          isSubmitting={isSubmitting}
          onCancel={() => setShowSubmitModal(false)}
          onSubmit={handleSubmitExam}
        />
      )}
    </div>
  );
};

// Submit Modal Component
const SubmitModal = ({ progress, isSubmitting, onCancel, onSubmit }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-xl font-bold text-gray-800 mb-4">
          Konfirmasi Pengiriman
        </h3>
        
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
          <div className="flex items-center">
            <div className="text-yellow-600 mr-2">⚠️</div>
            <p className="text-yellow-800 text-sm">
              {progress.answered === 0 
                ? 'Anda belum menjawab soal apapun.'
                : `Anda telah menjawab ${progress.answered} dari ${progress.total} soal.`
              }
            </p>
          </div>
        </div>

        <p className="text-gray-600 mb-6">
          Apakah Anda yakin ingin mengirim jawaban? Setelah dikirim, Anda tidak dapat mengubah jawaban lagi.
        </p>
        
        <div className="flex justify-end space-x-4">
          <button
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 disabled:text-gray-400 transition-colors"
          >
            Batal
          </button>
          <button
            onClick={onSubmit}
            disabled={isSubmitting}
            className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? 'Mengirim...' : 'Ya, Kirim Jawaban'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TakeExamPage;