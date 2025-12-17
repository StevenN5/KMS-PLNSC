import React, { createContext, useContext, useReducer } from 'react';

const ExamContext = createContext();

const examReducer = (state, action) => {
  switch (action.type) {
    case 'SET_EXAMS':
      return { ...state, exams: action.payload };
    case 'SET_CURRENT_EXAM':
      return { ...state, currentExam: action.payload };
    case 'SET_CURRENT_ATTEMPT':
      return { ...state, currentAttempt: action.payload };
    case 'SET_ANSWERS':
      return { ...state, userAnswers: action.payload };
    case 'UPDATE_ANSWER':
      return {
        ...state,
        userAnswers: {
          ...state.userAnswers,
          [action.payload.questionId]: action.payload.answer
        }
      };
    case 'SET_TIME_LEFT':
      return { ...state, timeLeft: action.payload };
    case 'SET_RESULTS':
      return { ...state, results: action.payload };
    case 'SET_HISTORY':
      return { ...state, history: action.payload };
    case 'SET_DOCUMENT_HISTORY':
      return { ...state, documentHistory: action.payload };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'CLEAR_CURRENT_EXAM':
      return { 
        ...state, 
        currentExam: null, 
        currentAttempt: null, 
        userAnswers: {}, 
        timeLeft: 0 
      };
    default:
      return state;
  }
};

const initialState = {
  exams: [],
  currentExam: null,
  currentAttempt: null,
  userAnswers: {},
  timeLeft: 0,
  results: [],
  history: [],
  documentHistory: [],
  loading: false,
  error: null
};

export const ExamProvider = ({ children }) => {
  const [state, dispatch] = useReducer(examReducer, initialState);

  const actions = {
    setExams: (exams) => dispatch({ type: 'SET_EXAMS', payload: exams }),
    setCurrentExam: (exam) => dispatch({ type: 'SET_CURRENT_EXAM', payload: exam }),
    setCurrentAttempt: (attempt) => dispatch({ type: 'SET_CURRENT_ATTEMPT', payload: attempt }),
    setAnswers: (answers) => dispatch({ type: 'SET_ANSWERS', payload: answers }),
    updateAnswer: (questionId, answer) => dispatch({ type: 'UPDATE_ANSWER', payload: { questionId, answer } }),
    setTimeLeft: (timeLeft) => dispatch({ type: 'SET_TIME_LEFT', payload: timeLeft }),
    setResults: (results) => dispatch({ type: 'SET_RESULTS', payload: results }),
    setHistory: (history) => dispatch({ type: 'SET_HISTORY', payload: history }),
    setDocumentHistory: (documentHistory) => dispatch({ type: 'SET_DOCUMENT_HISTORY', payload: documentHistory }),
    setLoading: (loading) => dispatch({ type: 'SET_LOADING', payload: loading }),
    setError: (error) => dispatch({ type: 'SET_ERROR', payload: error }),
    clearError: () => dispatch({ type: 'CLEAR_ERROR' }),
    clearCurrentExam: () => dispatch({ type: 'CLEAR_CURRENT_EXAM' })
  };

  const value = {
    ...state,
    ...actions
  };

  return (
    <ExamContext.Provider value={value}>
      {children}
    </ExamContext.Provider>
  );
};

export const useExam = () => {
  const context = useContext(ExamContext);
  if (!context) {
    throw new Error('useExam must be used within an ExamProvider');
  }
  return context;
};