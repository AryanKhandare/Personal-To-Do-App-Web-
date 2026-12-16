import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  Clock,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getInitials } from '../utils/dateUtils';

const STATUS_LINKS = [
  { label: 'Pending', status: 'pending', icon: Clock },
  { label: 'Upcoming', status: 'upcoming', icon: CalendarClock },
  { label: 'Overdue', status: 'overdue', icon: AlertTriangle },
  { label: 'Completed', status: 'completed', icon: CheckCircle2 },
];

export default function AppLayout({ children }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const currentStatusParam = searchParams.get('status') || 'all';

  async function handleLogout() {
    setLoggingOut(true);
    await logout();
    toast.info('You have been logged out.');
    navigate('/login', { replace: true });
  }

  function handleStatusNav(status) {
    setMobileNavOpen(false);
    if (status === 'all') {
      navigate('/dashboard');
    } else {
      navigate(`/dashboard?status=${status}`);
    }
  }

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop${mobileNavOpen ? ' open' : ''}`}
        onClick={() => setMobileNavOpen(false)}
      />

      <aside className={`sidebar${mobileNavOpen ? ' open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-mark">
              <CheckSquare size={19} />
            </div>
            <div>
              <p className="brand-title">TaskFlow</p>
              <p className="brand-subtitle">GetFly To-Do</p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-icon sidebar-close-btn"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-section-label">Workspace</span>

          <button
            type="button"
            className={`nav-item${
              location.pathname === '/dashboard' && currentStatusParam === 'all' ? ' active' : ''
            }`}
            onClick={() => handleStatusNav('all')}
          >
            <LayoutDashboard size={17} />
            <span>All Tasks</span>
          </button>

          {STATUS_LINKS.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === '/dashboard' && currentStatusParam === item.status;
            return (
              <button
                key={item.status}
                type="button"
                className={`nav-item${isActive ? ' active' : ''}`}
                onClick={() => handleStatusNav(item.status)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <span className="sidebar-section-label">Account</span>

          <NavLink
            to="/profile"
            onClick={() => setMobileNavOpen(false)}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <User size={17} />
            <span>Profile &amp; Security</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">{getInitials(user?.name)}</div>
            <div className="user-meta">
              <p className="user-name">{user?.name || 'User'}</p>
              <p className="user-email">{user?.email || ''}</p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ width: '100%' }}
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={15} />
            <span>{loggingOut ? 'Logging out...' : 'Log Out'}</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="mobile-topbar">
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="brand-mark" style={{ width: 30, height: 30 }}>
              <CheckSquare size={16} />
            </div>
            <span className="brand-title">TaskFlow</span>
          </div>

          <NavLink to="/profile" className="user-avatar" style={{ width: 32, height: 32, fontSize: '0.78rem' }} aria-label="Profile">
            {getInitials(user?.name)}
          </NavLink>
        </header>

        <main className="page-container">{children}</main>
      </div>
    </div>
  );
}
