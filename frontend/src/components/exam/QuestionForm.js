import React from 'react';

const QuestionForm = ({
  question,
  currentAnswer,
  onAnswerChange,
  questionNumber,
  isReview = false,
  correctAnswer,
  // tambahan: info hasil untuk mode review (isCorrect, questionType, dll)
  reviewResult,
}) => {
  const handleOptionClick = (answer) => {
    if (!isReview && typeof onAnswerChange === 'function') {
      onAnswerChange(question._id, answer);
    }
  };

  const handleEssayChange = (e) => {
    if (!isReview && typeof onAnswerChange === 'function') {
      onAnswerChange(question._id, e.target.value);
    }
  };

  const getOptionStyle = (optionValue) => {
    // Essay tidak pakai styling opsi
    if (question.questionType === 'essay') return 'bg-white border-gray-300';

    if (!isReview) {
      return currentAnswer === optionValue
        ? 'bg-blue-100 border-blue-500'
        : 'bg-white border-gray-300';
    }

    // REVIEW mode untuk pilihan ganda / true_false
    if (optionValue === correctAnswer) {
      return 'bg-green-100 border-green-500';
    }
    if (
      typeof currentAnswer !== 'undefined' &&
      currentAnswer === optionValue &&
      currentAnswer !== correctAnswer
    ) {
      return 'bg-red-100 border-red-500';
    }
    return 'bg-white border-gray-300';
  };

  const renderReviewBadge = () => {
    if (!isReview) return null;

    // Prioritas: gunakan reviewResult dari attempt jika ada
    const isCorrect =
      typeof reviewResult?.isCorrect !== 'undefined'
        ? reviewResult.isCorrect
        : undefined;

    // ESSAY
    if (question.questionType === 'essay') {
      if (isCorrect === true) {
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-300">
            BENAR
          </span>
        );
      }
      if (isCorrect === false) {
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-300">
            SALAH
          </span>
        );
      }
      // null / undefined → belum dinilai
      return (
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700 border border-yellow-300">
          BELUM DINILAI
        </span>
      );
    }

    // OBJEKTIF (pilihan ganda / true_false)
    const hasAnswer =
      typeof currentAnswer !== 'undefined' && currentAnswer !== null;

    if (!hasAnswer) {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-300">
          TIDAK DIJAWAB
        </span>
      );
    }

    const isCorrectByValue =
      typeof isCorrect === 'boolean'
        ? isCorrect
        : currentAnswer === correctAnswer;

    if (isCorrectByValue) {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-300">
          BENAR
        </span>
      );
    }

    return (
      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-300">
        SALAH
      </span>
    );
  };

  const renderOptions = () => {
    if (
      !question.options ||
      !Array.isArray(question.options) ||
      question.options.length === 0
    ) {
      return null;
    }

    return question.options.map((option, index) => {
      const optionText = typeof option === 'string' ? option : option.text;
      const optionValue = typeof option === 'string' ? index : option.value;

      return (
        <div
          key={index}
          className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${getOptionStyle(
            optionValue
          )} ${!isReview ? 'hover:bg-gray-50' : ''}`}
          onClick={() => handleOptionClick(optionValue)}
        >
          <div className="flex items-center">
            {/* radio indicator */}
            <div
              className={`w-6 h-6 rounded-full border-2 mr-3 flex items-center justify-center ${
                currentAnswer === optionValue
                  ? 'bg-blue-500 border-blue-500'
                  : 'border-gray-400'
              }`}
            >
              {currentAnswer === optionValue && (
                <div className="w-2 h-2 rounded-full bg-white" />
              )}
            </div>

            <span className="text-gray-800">{optionText}</span>

            {isReview && question.questionType !== 'essay' && (
              <div className="ml-auto">
                {optionValue === correctAnswer && (
                  <span className="bg-green-500 text-white px-2 py-1 rounded text-xs">
                    Jawaban Benar
                  </span>
                )}
                {optionValue === currentAnswer &&
                  currentAnswer !== correctAnswer && (
                    <span className="bg-red-500 text-white px-2 py-1 rounded text-xs">
                      Jawaban Anda
                    </span>
                  )}
              </div>
            )}
          </div>
        </div>
      );
    });
  };

  const renderEssay = () => {
    const value = typeof currentAnswer === 'string' ? currentAnswer : '';

    return (
      <div className="space-y-2">
        {!isReview && (
          <p className="text-sm text-gray-600">
            Jawab pertanyaan berikut dengan singkat dan jelas.
          </p>
        )}
        {isReview && (
          <p className="text-sm text-gray-600">
            Berikut adalah jawaban yang Anda tulis saat ujian.
          </p>
        )}
        <textarea
          value={value}
          onChange={handleEssayChange}
          rows={6}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent disabled:bg-gray-50"
          placeholder={
            isReview
              ? 'Tidak ada jawaban yang ditulis.'
              : 'Tulis jawaban Anda di sini...'
          }
          disabled={isReview}
        />
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            Soal #{questionNumber}
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Tipe:{' '}
            <span className="font-medium">
              {question.questionType === 'essay'
                ? 'Essay'
                : question.questionType === 'true_false'
                ? 'Benar / Salah'
                : 'Pilihan Ganda'}
            </span>
          </p>
        </div>

        <div className="flex flex-col items-end space-y-2">
          <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-sm">
            {question.points || 1} Poin
          </span>
          {renderReviewBadge()}
        </div>
      </div>

      {/* Question text */}
      <p className="text-gray-700 mb-6 text-lg">{question.questionText}</p>

      {/* Answer area */}
      {question.questionType === 'essay' ? (
        renderEssay()
      ) : (
        <div className="space-y-3">{renderOptions()}</div>
      )}

      {/* Explanation in review mode */}
      {isReview && question.explanation && (
        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-800 mb-2">Penjelasan:</h4>
          <p className="text-blue-700">{question.explanation}</p>
        </div>
      )}
    </div>
  );
};

export default QuestionForm;
