import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  BarChart3,
  Sparkles,
  FileSpreadsheet,
  Settings,
  LogOut,
  GraduationCap,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/students', label: 'Students', icon: Users },
  { to: '/students/add', label: 'Add Student', icon: UserPlus },
  { to: '/analytics', label: 'Performance Analytics', icon: BarChart3 },
  { to: '/recommendations', label: 'AI Recommendations', icon: Sparkles },
  { to: '/reports', label: 'Reports', icon: FileSpreadsheet },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose, onLogout }) {
  return (
    <>
      {isOpen && <div className="sidebar-backdrop d-lg-none" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <GraduationCap size={22} />
          </div>
          <div className="flex-grow-1 overflow-hidden">
            <div className="fw-bold text-white lh-sm" style={{ fontSize: '1.02rem' }}>
              EduPulse
            </div>
            <div className="text-secondary" style={{ fontSize: '0.73rem', color: '#94a3b8' }}>
              Academic Risk Analytics
            </div>
          </div>
          <button
            type="button"
            className="btn btn-link text-light p-0 d-lg-none"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/students' || to === '/dashboard'}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="sidebar-link text-danger" onClick={onLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
