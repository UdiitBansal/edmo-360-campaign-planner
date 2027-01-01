
import React, { useEffect, useState } from 'react';
import CampaignPlanner from './pages/CampaignPlanner';
import Approvals from './pages/Approvals';
import AuditActivity from './pages/AuditActivity';
import {
  Activity,
  LayoutDashboard,
  Megaphone,
  ShieldCheck,
  Sparkles,
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  LogOut,
} from 'lucide-react';

import {
  healthCheck,
  loginUser,
  getCurrentUser,
  logoutUser,
} from './services/api';

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('marketing@example.edu');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await loginUser(email, password);
      onLogin(data.user);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to login. Check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <span className="brand-mark">E</span>
          <span>EDMO <small>360</small></span>
        </div>

        <div className="login-icon">
          <LockKeyhole size={25} />
        </div>

        <h1>Welcome back</h1>
        <p className="login-subtitle">
          Sign in to your campaign workspace.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Email address</label>
          <div className="login-input">
            <Mail size={18} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <label>Password</label>
          <div className="login-input">
            <LockKeyhole size={18} />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && <div className="login-error">{error}</div>}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign in to workspace'}
          </button>
        </form>

        <p className="login-footer">
          Connected University · EDMO 360
        </p>
      </div>
    </div>
  );
}


function Dashboard({ user, onLogout }) {
  const [apiStatus, setApiStatus] = useState('Checking backend...');
  const [currentPage, setCurrentPage] = useState(
    window.location.hash.replace('#', '') || 'overview'
  );

  useEffect(() => {
    healthCheck()
      .then(() => setApiStatus('Backend connected'))
      .catch(() => setApiStatus('Backend not connected'));
  }, []);

  useEffect(() => {
    function handleHashChange() {
      setCurrentPage(
        window.location.hash.replace('#', '') || 'overview'
      );
    }

    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">E</span>
          <span>EDMO <small>360</small></span>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav>
          <a
            className={`nav-item ${currentPage === 'overview' ? 'active' : ''}`}
            href="#overview"
          >
            <LayoutDashboard size={18} /> Overview
          </a>

          <a
            className={`nav-item ${currentPage === 'planner' ? 'active' : ''}`}
            href="#planner"
          >
            <Megaphone size={18} /> Campaign planner
          </a>

          <a
            className={`nav-item ${currentPage === 'approvals' ? 'active' : ''}`}
            href="#approvals"
          >
            <ShieldCheck size={18} /> Approvals
          </a>

          <a
            className={`nav-item ${currentPage === 'activity' ? 'active' : ''}`}
            href="#activity"
          >
            <Activity size={18} /> Audit activity
          </a>
        </nav>

        <div className="sidebar-bottom">
          <span className="status-dot" />
          Connected University
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>
            {user.role === 'admissions'
              ? 'Admissions workspace'
              : 'Marketing workspace'}
          </span>

          <div className="user-pill">
            <span className="avatar">
              {user.name?.charAt(0).toUpperCase()}
            </span>
            {user.name}

            <button
              className="logout-button"
              onClick={onLogout}
              title="Logout"
            >
              <LogOut size={17} />
            </button>
          </div>
        </header>

        {currentPage === 'planner' ? (
          <CampaignPlanner />
        ) : currentPage === 'approvals' ? (
          <Approvals />
        ) : currentPage === 'activity' ? (
          <AuditActivity />
        ) : (
          <section className="welcome-section">
            <div className="eyebrow">
              <Sparkles size={15} /> CAMPAIGN WORKSPACE
            </div>

            <h1>Plan smarter campaigns.</h1>

            <p>
              Welcome, {user.name}. Manage your university marketing campaigns.
            </p>

            <div className="setup-card">
              <div>
                <strong>Your workspace is ready</strong>
                <p>
                  Next, connect event briefs, campaign recommendations
                  and approval workflows.
                </p>
              </div>

              <span className="api-status">
                <span className="status-dot" /> {apiStatus}
              </span>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}


export default function App() {
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem('edmo_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [checking, setChecking] = useState(
    () => Boolean(sessionStorage.getItem('edmo_token'))
  );

  useEffect(() => {
    async function verifySession() {
      if (!sessionStorage.getItem('edmo_token')) {
        setChecking(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser();

        if (!['marketing', 'admissions'].includes(currentUser.role)) {
          throw new Error('Unauthorized role');
        }

        setUser(currentUser);
        sessionStorage.setItem(
          'edmo_user',
          JSON.stringify(currentUser)
        );
      } catch {
        logoutUser();
        setUser(null);
      } finally {
        setChecking(false);
      }
    }

    verifySession();
  }, []);

  function handleLogout() {
    logoutUser();
    setUser(null);
  }

  if (checking) {
    return <div className="auth-loading">Checking your session...</div>;
  }

  if (!user) {
    return <LoginPage onLogin={(loggedInUser) => {
      if (!['marketing', 'admissions'].includes(loggedInUser.role)) {
        logoutUser();
        setUser(null);
        return;
      }
      setUser(loggedInUser);
    }} />;
  }

 

  return <Dashboard user={user} onLogout={handleLogout} />;
}
