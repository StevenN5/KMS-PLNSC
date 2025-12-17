// src/pages/ReviewExamPage.js
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useExamActions } from '../hooks/useExam';

// Question Navigation Component
const QuestionNavigation = ({ questions, currentQuestionIndex, answers, onQuestionSelect }) => {
  const getQuestionStatus = (question) => {
    const answer = answers.find(a => a.questionId === question._id);
    const hasAnswer =
      answer &&
      answer.answer !== undefined &&
      answer.answer !== null &&
      (typeof answer.answer !== 'string' || answer.answer.trim() !== '');

    // Belum dijawab sama sekali
    if (!hasAnswer) return 'unanswered';

    // Essay: selalu dianggap "pending / belum dinilai" (bukan salah)
    if (question.questionType === 'essay') {
      return 'pending';
    }

    // Non-essay: pakai isCorrect
    const isCorrect = !!answer.isCorrect;
    return isCorrect ? 'correct' : 'incorrect';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'correct':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'incorrect':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default:
        return 'bg-gray-100 text-gray-600 border-gray-300';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 sticky top-6">
      <h3 className="font-semibold text-gray-800 mb-4">Daftar Soal</h3>
      <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-4 gap-2">
        {questions.map((question, index) => {
          const status = getQuestionStatus(question);
          const isCurrent = index === currentQuestionIndex;

          return (
            <button
              key={question._id || index}
              onClick={() => onQuestionSelect(index)}
              className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center text-sm font-medium transition-all
                ${getStatusColor(status)}
                ${isCurrent ? 'ring-2 ring-blue-400 ring-offset-2' : ''}
                hover:scale-105 focus:outline-none
              `}
              title={`Soal ${index + 1}`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200">
        <h4 className="text-xs font-medium text-gray-700 mb-2">Keterangan:</h4>
        <div className="space-y-2 text-xs">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-100 border border-green-300 rounded mr-2"></div>
            <span className="text-gray-600">Jawaban Benar</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-red-100 border border-red-300 rounded mr-2"></div>
            <span className="text-gray-600">Jawaban Salah</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-yellow-100 border border-yellow-300 rounded mr-2"></div>
            <span className="text-gray-600">Essay Belum Dinilai</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-gray-100 border border-gray-300 rounded mr-2"></div>
            <span className="text-gray-600">Tidak Dijawab</span>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <Link
          to="/exams"
          className="w-full bg-gray-600 hover:bg-gray-700 text-white text-center py-2 px-4 rounded-lg transition-colors block"
        >
          Kembali ke Ujian
        </Link>
      </div>
    </div>
  );
};

// Question Review Component
const QuestionReview = ({ question, answer, questionNumber, totalQuestions, onPrev, onNext }) => {
  if (!question) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="text-red-500 text-6xl mb-4">❌</div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Data Soal Tidak Valid</h2>
        <p className="text-gray-600">Soal tidak dapat ditampilkan.</p>
      </div>
    );
  }

  const isEssay = question.questionType === 'essay';

  const getAnswerStatus = () => {
    const hasAnswer =
      answer &&
      answer.answer !== undefined &&
      answer.answer !== null &&
      (typeof answer.answer !== 'string' || answer.answer.trim() !== '');

    if (!hasAnswer) {
      return { status: 'TIDAK DIJAWAB', style: 'bg-gray-100 text-gray-600' };
    }

    // Essay: jangan dianggap "SALAH" sebelum dinilai
    if (isEssay) {
      return { status: 'BELUM DINILAI', style: 'bg-yellow-100 text-yellow-800' };
    }

    // Non-essay: pakai flag isCorrect
    return answer.isCorrect
      ? { status: 'BENAR', style: 'bg-green-100 text-green-800' }
      : { status: 'SALAH', style: 'bg-red-100 text-red-800' };
  };

  const renderMultipleChoice = () => {
    const options = question.options || [];

    if (options.length === 0) {
      return (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800">Tidak ada pilihan jawaban tersedia.</p>
        </div>
      );
    }

    return options.map((option, index) => {
      const isSelected = answer && answer.answer === index;
      const isCorrect = index === question.correctAnswer;

      return (
        <div
          key={index}
          className={`p-3 rounded-lg border-2 transition-all ${
            isCorrect
              ? 'bg-green-50 border-green-300'
              : isSelected && !isCorrect
              ? 'bg-red-50 border-red-300'
              : 'bg-white border-gray-200'
          }`}
        >
          <div className="flex items-center">
            <div
              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-3 ${
                isCorrect
                  ? 'bg-green-500 border-green-500 text-white'
                  : isSelected && !isCorrect
                  ? 'bg-red-500 border-red-500 text-white'
                  : 'border-gray-300'
              }`}
            >
              {isCorrect && '✓'}
              {isSelected && !isCorrect && '✗'}
            </div>
            <span
              className={`font-medium ${
                isCorrect
                  ? 'text-green-800'
                  : isSelected && !isCorrect
                  ? 'text-red-800'
                  : 'text-gray-700'
              }`}
            >
              {option || `Pilihan ${index + 1}`}
            </span>
            {isCorrect && (
              <span className="ml-auto text-green-600 text-sm font-semibold">
                Jawaban Benar
              </span>
            )}
            {isSelected && !isCorrect && (
              <span className="ml-auto text-red-600 text-sm font-semibold">
                Jawaban Anda
              </span>
            )}
          </div>
        </div>
      );
    });
  };

  const renderTrueFalse = () => {
    const options = ['Benar', 'Salah'];

    return options.map((option, index) => {
      const isSelected = answer && answer.answer === index;
      const isCorrect = index === question.correctAnswer;

      return (
        <div
          key={index}
          className={`p-3 rounded-lg border-2 transition-all ${
            isCorrect
              ? 'bg-green-50 border-green-300'
              : isSelected && !isCorrect
              ? 'bg-red-50 border-red-300'
              : 'bg-white border-gray-200'
          }`}
        >
          <div className="flex items-center">
            <div
              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-3 ${
                isCorrect
                  ? 'bg-green-500 border-green-500 text-white'
                  : isSelected && !isCorrect
                  ? 'bg-red-500 border-red-500 text-white'
                  : 'border-gray-300'
              }`}
            >
              {isCorrect && '✓'}
              {isSelected && !isCorrect && '✗'}
            </div>
            <span
              className={`font-medium ${
                isCorrect
                  ? 'text-green-800'
                  : isSelected && !isCorrect
                  ? 'text-red-800'
                  : 'text-gray-700'
              }`}
            >
              {option}
            </span>
            {isCorrect && (
              <span className="ml-auto text-green-600 text-sm font-semibold">
                Jawaban Benar
              </span>
            )}
            {isSelected && !isCorrect && (
              <span className="ml-auto text-red-600 text-sm font-semibold">
                Jawaban Anda
              </span>
            )}
          </div>
        </div>
      );
    });
  };

  const renderEssay = () => {
    return (
      <div className="space-y-4">
        <div>
          <h4 className="font-medium text-gray-700 mb-2">Jawaban Anda:</h4>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-gray-800 whitespace-pre-wrap">
              {answer?.answer && String(answer.answer).trim() !== ''
                ? answer.answer
                : 'Tidak ada jawaban'}
            </p>
          </div>
        </div>

        {question.correctAnswer && (
          <div>
            <h4 className="font-medium text-gray-700 mb-2">Jawaban Contoh:</h4>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-800 whitespace-pre-wrap">
                {question.correctAnswer}
              </p>
            </div>
          </div>
        )}

        {question.explanation && (
          <div>
            <h4 className="font-medium text-gray-700 mb-2">Penjelasan:</h4>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800">{question.explanation}</p>
            </div>
          </div>
        )}
      </div>
    );
  };

  const answerStatus = getAnswerStatus();

  const renderQuestionContent = () => {
    const questionType = question.questionType || 'multiple_choice';

    switch (questionType) {
      case 'multiple_choice':
        return renderMultipleChoice();
      case 'true_false':
        return renderTrueFalse();
      case 'essay':
        return renderEssay();
      default:
        return (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800">Tipe soal tidak dikenali: {questionType}</p>
          </div>
        );
    }
  };

  const points = question.points || 1;
  const hasAnswer =
    answer &&
    answer.answer !== undefined &&
    answer.answer !== null &&
    (typeof answer.answer !== 'string' || answer.answer.trim() !== '');

  let pointsClass = 'text-gray-600';
  let pointsText = '+0';

  if (!isEssay) {
    if (answer?.isCorrect) {
      pointsClass = 'text-green-600';
      pointsText = `+${points}`;
    } else if (hasAnswer) {
      pointsClass = 'text-red-600';
      pointsText = '+0';
    }
  } else {
    // Essay: jangan dikasih merah, tampilkan netral
    pointsClass = hasAnswer ? 'text-yellow-600' : 'text-gray-600';
    pointsText = hasAnswer ? '+0 (menunggu penilaian)' : '+0';
  }

  return (
    <div className="space-y-6">
      {/* Question Card */}
      <div className="bg-white rounded-lg shadow-lg">
        <div className="border-b border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800">
              Soal {questionNumber} dari {totalQuestions}
            </h2>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${answerStatus.style}`}>
              {answerStatus.status}
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-800 mb-3">
              {question.questionText || 'Pertanyaan tidak tersedia'}
            </h3>

            <div className="space-y-3">
              {renderQuestionContent()}
            </div>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="border-t border-gray-200 p-6 bg-gray-50 rounded-b-lg">
          <div className="flex justify-between items-center">
            <button
              onClick={onPrev}
              disabled={questionNumber === 1}
              className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Себelumnya
            </button>

            <span className="text-gray-600 font-medium">
              {questionNumber} / {totalQuestions}
            </span>

            <button
              onClick={onNext}
              disabled={questionNumber === totalQuestions}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors"
            >
              Selanjutnya
            </button>
          </div>
        </div>
      </div>

      {/* Points Card */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-gray-800">Poin Soal</h4>
            <p className="text-gray-600 text-sm">
              Soal ini bernilai {points} poin
              {isEssay && ' (nilai akhir ditentukan oleh penilaian admin)'}
            </p>
          </div>
          <div className={`text-lg font-bold ${pointsClass}`}>
            {pointsText}
          </div>
        </div>
      </div>
    </div>
  );
};

// Main ReviewExamPage Component
const ReviewExamPage = () => {
  const { id: attemptId } = useParams();
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const { fetchAttempt } = useExamActions();

  const getResultStatus = (score, passingGrade) => {
    if (score >= passingGrade) {
      return {
        status: 'LULUS',
        textColor: 'text-green-600',
        bgColor: 'bg-green-100'
      };
    } else {
      return {
        status: 'TIDAK LULUS',
        textColor: 'text-red-600',
        bgColor: 'bg-red-100'
      };
    }
  };

  const formatTimeSpent = (seconds) => {
    if (!seconds || typeof seconds !== 'number') return '0 detik';

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    if (minutes === 0) {
      return `${remainingSeconds} detik`;
    }

    return `${minutes} menit${remainingSeconds > 0 ? ` ${remainingSeconds} detik` : ''}`;
  };

  const safeGetResultStatus = (score, passingGrade) => {
    if (typeof score !== 'number' || typeof passingGrade !== 'number') {
      return {
        status: 'TIDAK DIKETAHUI',
        textColor: 'text-gray-600',
        bgColor: 'bg-gray-100'
      };
    }
    return getResultStatus(score, passingGrade);
  };

  useEffect(() => {
    const fetchAttemptData = async () => {
      try {
        setLoading(true);
        setError(null);

        const attemptData = await fetchAttempt(attemptId);

        if (!attemptData) {
          throw new Error('Data attempt tidak ditemukan');
        }

        if (!attemptData.exam || !attemptData.exam.questions) {
          throw new Error('Data ujian tidak lengkap');
        }

        setAttempt(attemptData);
      } catch (err) {
        console.error('Error fetching exam attempt:', err);
        setError(err.message || 'Gagal mengambil data attempt');
      } finally {
        setLoading(false);
      }
    };

    if (attemptId) {
      fetchAttemptData();
    } else {
      setError('ID Attempt tidak valid');
      setLoading(false);
    }
  }, [attemptId, fetchAttempt]);

  const navigateToQuestion = (index) => {
    if (index >= 0 && index < (attempt?.exam?.questions?.length || 0)) {
      setCurrentQuestionIndex(index);
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < (attempt?.exam?.questions?.length || 0) - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  // Render states
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat review ujian...</p>
        </div>
      </div>
    );
  }

  if (error || !attempt) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">❌</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Terjadi Kesalahan</h2>
          <p className="text-gray-600 mb-4">{error || 'Data tidak ditemukan'}</p>
          <div className="space-y-2">
            <button
              onClick={() => navigate('/exams')}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Kembali ke Daftar Ujian
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { exam, score, answers = [], timeSpent = 0 } = attempt;

  if (!exam) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-yellow-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Data Tidak Lengkap</h2>
          <p className="text-gray-600 mb-4">Data exam tidak ditemukan.</p>
          <button
            onClick={() => navigate('/exams')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Kembali ke Daftar Ujian
          </button>
        </div>
      </div>
    );
  }

  const questions = exam.questions || [];
  const resultStatus = safeGetResultStatus(score, exam.passingGrade || 70);
  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = currentQuestion
    ? answers.find(a => String(a.questionId) === String(currentQuestion._id))
    : null;
  const correctAnswersCount = answers.filter(a => a.isCorrect === true).length;
  const totalQuestions = questions.length;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header Section */}
        <div className="bg-white rounded-lg shadow-lg mb-6">
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 rounded-t-lg">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl font-bold mb-2">Review Jawaban Ujian</h1>
                <p className="text-blue-100">{exam.title}</p>
                {exam.description && (
                  <p className="text-blue-200 text-sm mt-1">{exam.description}</p>
                )}
              </div>
              <div className="mt-4 md:mt-0 text-center md:text-right">
                <div className={`text-3xl font-bold ${resultStatus.textColor} mb-2`}>
                  {typeof score === 'number' ? score.toFixed(1) : '0'}%
                </div>
                <div
                  className={`px-4 py-1 rounded-full text-sm font-semibold ${resultStatus.bgColor} ${resultStatus.textColor}`}
                >
                  {resultStatus.status}
                </div>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Soal:</span>
                <span className="font-semibold">{totalQuestions}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Jawaban Benar (otomatis):</span>
                <span className="font-semibold text-green-600">
                  {correctAnswersCount}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Waktu Digunakan:</span>
                <span className="font-semibold">{formatTimeSpent(timeSpent)}</span>
              </div>
            </div>
          </div>
        </div>

        {questions.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="text-yellow-500 text-6xl mb-4">📝</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Tidak Ada Soal</h2>
            <p className="text-gray-600 mb-4">Ujian ini tidak memiliki soal untuk direview.</p>
            <Link
              to="/exams"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Kembali ke Daftar Ujian
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Navigation Sidebar */}
            <div className="lg:w-1/4">
              <QuestionNavigation
                questions={questions}
                currentQuestionIndex={currentQuestionIndex}
                answers={answers}
                onQuestionSelect={navigateToQuestion}
              />
            </div>

            {/* Question Content */}
            <div className="lg:w-3/4">
              {currentQuestion ? (
                <QuestionReview
                  question={currentQuestion}
                  answer={currentAnswer}
                  questionNumber={currentQuestionIndex + 1}
                  totalQuestions={totalQuestions}
                  onPrev={prevQuestion}
                  onNext={nextQuestion}
                />
              ) : (
                <div className="bg-white rounded-lg shadow-lg p-8 text-center">
                  <p className="text-gray-600">Soal tidak ditemukan.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewExamPage;
