import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Menu, UserCircle2, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROUTE_META = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of student performance & academic risk' },
  '/students': { title: 'Students', subtitle: 'Manage student records and risk levels' },
  '/students/add': { title: 'Add Student', subtitle: 'Register a student and compute performance score' },
  '/analytics': { title: 'Performance Analytics', subtitle: 'Cohort score distributions and comparisons' },
  '/recommendations': { title: 'AI Recommendations', subtitle: 'Personalized study plans powered by Gemini & fallback rules' },
  '/reports': { title: 'Reports', subtitle: 'Filter academic records and export CSV reports' },
  '/settings': { title: 'Settings', subtitle: 'Scoring weights, thresholds, and system configuration' },
};

export default function Navbar({ onToggleSidebar, onLogout }) {
  const { user } = useAuth();
  const location = useLocation();

  let meta = ROUTE_META[location.pathname];
  if (!meta) {
    if (location.pathname.includes('/edit')) {
      meta = { title: 'Edit Student', subtitle: 'Update academic indicators and recalculate score' };
    } else if (location.pathname.startsWith('/students/')) {
      meta = { title: 'Student Details', subtitle: 'Individual performance profile and recommendations' };
    } else {
      meta = { title: 'EduPulse', subtitle: 'Student Performance & Academic Risk Analysis' };
    }
  }

  return (
    <header className="top-navbar">
      <div className="d-flex align-items-center gap-3 min-w-0">
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm d-lg-none d-flex align-items-center justify-content-center"
          onClick={onToggleSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>
        <div className="min-w-0">
          <h5 className="mb-0 fw-semibold text-truncate" style={{ fontSize: '1.05rem' }}>
            {meta.title}
          </h5>
          <div className="text-muted small text-truncate d-none sm-block d-md-block">
            {meta.subtitle}
          </div>
        </div>
      </div>

      <div className="dropdown">
        <button
          className="btn btn-light border d-flex align-items-center gap-2 rounded-pill px-3 py-1 dropdown-toggle"
          type="button"
          data-bs-toggle="dropdown"
          aria-expanded="false"
        >
          <UserCircle2 size={20} className="text-primary" />
          <span className="fw-medium small">{user?.username || 'Teacher'}</span>
        </button>
        <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0 mt-2">
          <li className="px-3 py-2 border-bottom">
            <div className="fw-semibold small">{user?.username}</div>
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
              {user?.role === 'ROLE_ADMIN' ? 'Administrator' : 'Faculty / Teacher'}
            </div>
          </li>
          <li>
            <Link className="dropdown-item d-flex align-items-center gap-2 py-2" to="/settings">
              <Settings size={15} />
              <span>Settings</span>
            </Link>
          </li>
          <li>
            <button
              type="button"
              className="dropdown-item d-flex align-items-center gap-2 py-2 text-danger"
              onClick={onLogout}
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </li>
        </ul>
      </div>
    </header>
  );
}
