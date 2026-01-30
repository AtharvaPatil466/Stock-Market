import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import StockDetail from './pages/StockDetail';

import Portfolio from './pages/Portfolio';
import Compare from './pages/Compare';
import AIInsights from './pages/AIInsights';
import News from './pages/News';
import Market from './pages/Market';
import MarketHeatmapPage from './pages/MarketHeatmapPagePhase3';
import TransactionHistory from './pages/TransactionHistory';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Signup from './pages/Signup';
import RLDashboard from './components/rl/RLDashboard';
import AIChatWidget from './components/ai/AIChatWidget';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/AuthContextDefinition';

import { MarketProvider } from './context/MarketContext';
import { LearnProvider } from './context/LearnContext';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <MarketProvider>
        <LearnProvider>
          <Router>
            <div className="App">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/" element={<Navigate to="/dashboard" />} />
                <Route element={<Layout />}>
                  <Route path="dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                  <Route path="stock/:symbol" element={<ProtectedRoute><StockDetail /></ProtectedRoute>} />
                  <Route path="portfolio" element={<ProtectedRoute><Portfolio /></ProtectedRoute>} />
                  <Route path="compare" element={<ProtectedRoute><Compare /></ProtectedRoute>} />
                  <Route path="ai-insights" element={<ProtectedRoute><RLDashboard /></ProtectedRoute>} />
                  <Route path="news" element={<ProtectedRoute><News /></ProtectedRoute>} />
                  <Route path="market" element={<ProtectedRoute><Market /></ProtectedRoute>} />
                  <Route path="market/heatmap" element={<ProtectedRoute><MarketHeatmapPage /></ProtectedRoute>} />
                  <Route path="history" element={<ProtectedRoute><TransactionHistory /></ProtectedRoute>} />
                  <Route path="settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                </Route>
              </Routes>
              <AIChatWidget />
            </div>
          </Router>
        </LearnProvider>
      </MarketProvider>
    </AuthProvider>
  );
}

export default App;
