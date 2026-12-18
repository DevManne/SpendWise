import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AppLayout from './layouts/AppLayout';
import AuthPage from './pages/AuthPage';
import Transactions from './pages/Transactions';
import Status from './components/common/Status';
import Budgets from './pages/Budgets';
import Profile from './pages/Profile';
// Charts are large, so these two pages load on demand.
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Analytics = lazy(() => import('./pages/Analytics'));
const later = (Page) => <Suspense fallback={<Status />}><Page /></Suspense>;

function Guard({ signedIn }) {
  const { user } = useAuth();
  if (user === undefined) return <div className="skeleton m-6" role="status" aria-label="Loading" />;
  if (Boolean(user) !== signedIn) return <Navigate to={signedIn ? '/login' : '/dashboard'} replace />;
  return <Outlet />;
}
export default function App() {
  return (
    <Routes>
      <Route element={<Guard signedIn={false} />}>
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" />} />
      </Route>
      <Route element={<Guard signedIn />}>
        <Route element={<AppLayout />}><Route path="/dashboard" element={later(Dashboard)} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/budgets" element={<Budgets />} />
          <Route path="/analytics" element={later(Analytics)} />
          <Route path="/profile" element={<Profile />} /></Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
