import { useState, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import ProtectedRoute from './layouts/ProtectedRoute';

const HomePage = lazy(() => import('./pages/HomePage'));
const LabsPage = lazy(() => import('./pages/LabsPage'));
const WorkspacePage = lazy(() => import('./pages/WorkspacePage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const QuizPage = lazy(() => import('./pages/QuizPage'));
const CertificatesPage = lazy(() => import('./pages/CertificatesPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const TeacherPage = lazy(() => import('./pages/TeacherPage'));
const StudentSessionPage = lazy(() => import('./pages/StudentSessionPage'));

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-900">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function AppShell() {
  const [authModal, setAuthModal] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const isWorkspace = location.pathname.startsWith('/workspace');

  const handleAuthSuccess = (user) => {
    setAuthModal(null);
    if (user?.role === 'teacher') navigate('/teacher');
    else if (user?.role === 'admin') navigate('/admin');
    else navigate('/labs');
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
      {!isWorkspace && <Navbar onAuthClick={(mode) => setAuthModal(mode)} />}

      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<HomePage onAuthClick={(mode) => setAuthModal(mode)} />} />
          <Route path="/labs" element={<ProtectedRoute><LabsPage /></ProtectedRoute>} />
          <Route path="/workspace/:id" element={<ProtectedRoute><WorkspacePage /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/quiz/:labId" element={<ProtectedRoute><QuizPage /></ProtectedRoute>} />
          <Route path="/certificates" element={<ProtectedRoute><CertificatesPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
          <Route path="/teacher" element={<ProtectedRoute roles={['teacher','admin']}><TeacherPage /></ProtectedRoute>} />
          <Route path="/session/join/:token" element={<ProtectedRoute><StudentSessionPage /></ProtectedRoute>} />
          <Route path="*" element={
            <div className="flex items-center justify-center min-h-screen text-slate-500 dark:text-slate-400 text-xl">
              404 — Page not found
            </div>
          } />
        </Routes>
      </Suspense>

      {authModal && (
        <AuthModal
          mode={authModal}
          onClose={() => setAuthModal(null)}
          onSuccess={handleAuthSuccess}
        />
      )}

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: { borderRadius: '10px', fontSize: '14px' },
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppShell />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
