// src/App.js
import React, { useEffect, useState, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Contexts
import { AuthProvider } from './contexts/AuthContext';
import { ExamProvider } from './contexts/ExamContext';
import { ActivityProvider } from './contexts/ActivityContext';

// Components
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import Chatbot from './components/Chatbot';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import RepositoryPage from './pages/RepositoryPage';
import DocumentDetailPage from './pages/DocumentDetailPage';
import UploadPage from './pages/UploadPage';
import ExamsSection from './components/ExamsSection';
import TakeExamPage from './pages/TakeExamPage';
import ExamResultsPage from './pages/ExamResultsPage';
import ReviewExamPage from './pages/ReviewExamPage';
import CreateExamPage from './pages/CreateExamPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AboutPage from './pages/AboutPage';
import ProfilePage from './pages/ProfilePage';
import HistoryPage from './pages/HistoryPage';

// Admin Exam Pages
import AdminExamsTab from './components/admin/AdminExamsTab';
import AdminAttemptsTab from './components/admin/AdminAttemptsTab';
import AdminGradeEssayPage from './pages/AdminGradeEssayPage';
import EditExamPage from './pages/EditExamPage';

// Loading Screens
const AppLoading = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin h-16 w-16 border-b-2 border-cyan-600 rounded-full mx-auto mb-4"></div>
      Loading Application…
    </div>
  </div>
);

const ConnectionError = ({ onRetry }) => (
  <div className="min-h-screen flex items-center justify-center bg-gray-100">
    <div className="p-6 bg-white rounded-lg shadow text-center">
      <h2 className="text-xl font-bold">Server connection failed</h2>
      <button className="w-full mt-4 bg-cyan-600 text-white p-3 rounded" onClick={onRetry}>
        Retry
      </button>
      <button className="w-full mt-3 bg-gray-600 text-white p-3 rounded" onClick={() => window.location.reload()}>
        Reload Page
      </button>
    </div>
  </div>
);

function App() {
  const [backendConnected, setBackendConnected] = useState(null);

  const checkBackendConnection = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:5000/api/health');
      const data = await res.json();
      setBackendConnected(data.status === 'OK');
    } catch {
      setBackendConnected(false);
    }
  }, []);

  useEffect(() => {
    checkBackendConnection();
  }, [checkBackendConnection]);

  if (backendConnected === null) return <AppLoading />;
  if (!backendConnected) return <ConnectionError onRetry={checkBackendConnection} />;

  return (
    <AuthProvider>
      <ExamProvider>
        <ActivityProvider>
          <Router>
            <Navbar />

            <main className="min-h-screen">
              <Routes>

                {/* PUBLIC ROUTES */}
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* USER ROUTES */}
                <Route path="/home" element={<PrivateRoute><HomePage /></PrivateRoute>} />
                <Route path="/repository" element={<PrivateRoute><RepositoryPage /></PrivateRoute>} />
                <Route path="/documents/:id" element={<PrivateRoute><DocumentDetailPage /></PrivateRoute>} />
                <Route path="/history" element={<PrivateRoute><HistoryPage /></PrivateRoute>} />
                <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
                <Route path="/about" element={<PrivateRoute><AboutPage /></PrivateRoute>} />

                {/* EXAMS */}
                <Route path="/exams" element={<PrivateRoute><ExamsSection /></PrivateRoute>} />
                <Route path="/exams/take/:id" element={<PrivateRoute><TakeExamPage /></PrivateRoute>} />
                <Route path="/exams/results/:id" element={<PrivateRoute><ExamResultsPage /></PrivateRoute>} />
                <Route path="/exams/review/:id" element={<PrivateRoute><ReviewExamPage /></PrivateRoute>} />

                {/* ADMIN EXAMS */}
                <Route path="/admin/exams" element={<PrivateRoute adminOnly><AdminExamsTab /></PrivateRoute>} />
                <Route path="/admin/exams/create" element={<PrivateRoute adminOnly><CreateExamPage /></PrivateRoute>} />
                <Route path="/admin/exams/:id/attempts" element={<PrivateRoute adminOnly><AdminAttemptsTab /></PrivateRoute>} />
                <Route path="/admin/attempts/:attemptId" element={<PrivateRoute adminOnly><ReviewExamPage /></PrivateRoute>} />
                <Route path="/admin/attempts/:attemptId/grade" element={<PrivateRoute adminOnly><AdminGradeEssayPage /></PrivateRoute>} />
                <Route path="/admin/exams/edit/:id" element={<PrivateRoute adminOnly><EditExamPage /></PrivateRoute>} />

                {/* ADMIN DASHBOARD */}
                <Route path="/admin" element={<PrivateRoute adminOnly><AdminDashboardPage /></PrivateRoute>} />
                <Route path="/upload" element={<PrivateRoute adminOnly><UploadPage /></PrivateRoute>} />

                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            </main>

            <Chatbot />
            <ToastContainer theme="light" />

          </Router>
        </ActivityProvider>
      </ExamProvider>
    </AuthProvider>
  );
}

export default App;
