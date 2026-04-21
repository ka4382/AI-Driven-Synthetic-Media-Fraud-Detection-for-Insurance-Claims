/**
 * App.jsx — Root application with routing
 */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ClaimsProvider } from './context/ClaimsContext';

// Pages
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import CustomerDashboard from './pages/CustomerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import SubmitClaim from './pages/SubmitClaim';
import AnalysisResult from './pages/AnalysisResult';
import ClaimHistory from './pages/ClaimHistory';
import AdminPanel from './pages/AdminPanel';

// Protected route wrapper
function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="page-container" style={{ alignItems: 'center', justifyContent: 'center', display: 'flex' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 48, height: 48, border: '3px solid rgba(0,212,255,0.2)', borderTopColor: '#00d4ff', borderRadius: '50%', animation: 'rotate 0.8s linear infinite', margin: '0 auto 16px' }} />
        <p style={{ color: 'var(--text-secondary)' }}>Loading...</p>
      </div>
    </div>
  );
  if (!user) return <Navigate to="/auth" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace /> : <AuthPage />} />
      
      {/* Customer routes */}
      <Route path="/dashboard" element={<ProtectedRoute><CustomerDashboard /></ProtectedRoute>} />
      <Route path="/submit" element={<ProtectedRoute><SubmitClaim /></ProtectedRoute>} />
      <Route path="/result/:claimId" element={<ProtectedRoute><AnalysisResult /></ProtectedRoute>} />
      <Route path="/history" element={<ProtectedRoute><ClaimHistory /></ProtectedRoute>} />

      {/* Admin routes */}
      <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/claims" element={<ProtectedRoute adminOnly><AdminPanel /></ProtectedRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ClaimsProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: 'rgba(13, 17, 23, 0.95)',
                color: '#f0f6fc',
                border: '1px solid rgba(255,255,255,0.08)',
                backdropFilter: 'blur(20px)',
                fontSize: '14px',
                fontFamily: "'Inter', sans-serif",
                borderRadius: '12px',
                padding: '12px 16px',
              },
              success: { iconTheme: { primary: '#00ff88', secondary: '#000' } },
              error: { iconTheme: { primary: '#ff3b3b', secondary: '#000' } },
            }}
          />
        </ClaimsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
