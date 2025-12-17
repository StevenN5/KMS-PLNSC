import React from 'react';

const QuestionNavigator = ({
  questions = [],
  currentQuestionIndex,
  userAnswers = {},
  onQuestionSelect,
  isReview = false,
}) => {
  // hitung progress lokal
  const calculateProgress = (questions, answers) => {
    const total = questions.length;

    // anggap "answered" kalau ada entry di userAnswers (apapun bentuknya)
    let answered = 0;
    questions.forEach((q) => {
      const val = answers[q._id];
      if (
        typeof val !== 'undefined' &&
        val !== null &&
        !(typeof val === 'string' && val.trim() === '')
      ) {
        answered += 1;
      }
    });

    return {
      answered,
      total,
      percentage: total > 0 ? Math.round((answered / total) * 100) : 0,
    };
  };

  const { answered, total, percentage } = calculateProgress(
    questions,
    userAnswers
  );

  const getQuestionStatus = (question) => {
    const raw = userAnswers[question._id];

    // MODE KERJAKAN UJIAN (bukan review)
    if (!isReview) {
      if (
        typeof raw === 'undefined' ||
        raw === null ||
        (typeof raw === 'string' && raw.trim() === '')
      ) {
        return 'unanswered';
      }
      return 'answered';
    }

    // MODE REVIEW – raw bisa berupa:
    // - nilai langsung (index / text)
    // - object { answer, isCorrect, questionType, ... }
    const answerObj =
      raw && typeof raw === 'object' && raw !== null
        ? raw
        : { answer: raw, isCorrect: undefined };

    const isCorrect = answerObj.isCorrect;
    const hasAnswer =
      typeof answerObj.answer !== 'undefined' &&
      answerObj.answer !== null &&
      !(typeof answerObj.answer === 'string' && answerObj.answer.trim() === '');

    // ESSAY
    if (question.questionType === 'essay') {
      if (!hasAnswer) return 'unanswered';

      if (isCorrect === null || typeof isCorrect === 'undefined') {
        return 'pending';
      }
      return isCorrect ? 'correct' : 'incorrect';
    }

    // OBJEKTIF
    if (!hasAnswer) return 'unanswered';

    if (typeof isCorrect === 'boolean') {
      return isCorrect ? 'correct' : 'incorrect';
    }

    // fallback kalau backend belum isi isCorrect
    return 'answered';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'answered':
        return 'bg-blue-500 border-blue-600 text-white';
      case 'correct':
        return 'bg-green-500 border-green-600 text-white';
      case 'incorrect':
        return 'bg-red-500 border-red-600 text-white';
      case 'pending':
        return 'bg-yellow-400 border-yellow-500 text-white';
      default:
        return 'bg-white border-gray-400 text-gray-700';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Progress</span>
          <span className="text-sm text-gray-600">
            {answered}/{total} ({percentage}%)
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-blue-600 h-3 rounded-full transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* Question grid */}
      <div className="mb-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Navigasi Soal</h3>
        <div className="grid grid-cols-5 gap-2">
          {questions.map((question, index) => {
            const status = getQuestionStatus(question);
            const isCurrent = index === currentQuestionIndex;

            return (
              <button
                key={question._id || index}
                onClick={() => onQuestionSelect(index)}
                className={`
                  w-10 h-10 rounded-lg border-2 flex items-center justify-center text-sm font-medium
                  ${getStatusColor(status)}
                  ${isCurrent ? 'ring-2 ring-blue-400 ring-offset-2' : ''}
                  transition-all hover:scale-105 focus:outline-none
                `}
                title={`Soal ${index + 1}`}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="border-t pt-4">
        <h4 className="text-xs font-medium text-gray-700 mb-2">Keterangan:</h4>
        <div className="flex flex-wrap gap-3 text-xs">
          {!isReview ? (
            <>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded mr-1" />
                <span className="text-gray-600">Terjawab</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-white border border-gray-400 rounded mr-1" />
                <span className="text-gray-600">Belum dijawab</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded mr-1" />
                <span className="text-gray-600">Benar</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-red-500 rounded mr-1" />
                <span className="text-gray-600">Salah</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-400 rounded mr-1" />
                <span className="text-gray-600">Belum dinilai (Essay)</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-white border border-gray-400 rounded mr-1" />
                <span className="text-gray-600">Tidak dijawab</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuestionNavigator;
