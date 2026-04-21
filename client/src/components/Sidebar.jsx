/**
 * Sidebar — Collapsible navigation sidebar for app section
 */
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Shield, LayoutDashboard, FileText, History,
  AlertTriangle, Users, BarChart3, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const CUSTOMER_LINKS = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: FileText, label: 'Submit Claim', path: '/submit' },
  { icon: History, label: 'Claim History', path: '/history' },
];

const ADMIN_LINKS = [
  { icon: BarChart3, label: 'Admin Overview', path: '/admin' },
  { icon: AlertTriangle, label: 'Flagged Claims', path: '/admin/claims' },
];

export default function Sidebar() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const links = isAdmin ? ADMIN_LINKS : CUSTOMER_LINKS;

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      style={{
        width: collapsed ? 64 : 220,
        minHeight: '100%',
        background: 'rgba(13, 17, 23, 0.6)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(20px)',
        display: 'flex',
        flexDirection: 'column',
        padding: '20px 0',
        transition: 'width 0.3s ease',
        flexShrink: 0,
        position: 'relative',
      }}
    >
      {/* Collapse button */}
      <button
        id="sidebar-collapse-btn"
        onClick={() => setCollapsed(c => !c)}
        style={{
          position: 'absolute', right: -12, top: 24,
          width: 24, height: 24,
          background: '#0d1117',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: 'var(--text-secondary)', zIndex: 10,
        }}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>

      {/* Navigation items */}
      <nav style={{ padding: '0 10px', flex: 1 }}>
        <div style={{ marginBottom: 8, padding: '4px 8px' }}>
          {!collapsed && (
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: 1, textTransform: 'uppercase' }}>
              Navigation
            </span>
          )}
        </div>
        {links.map(({ icon: Icon, label, path }) => {
          const isActive = location.pathname === path;
          return (
            <motion.button
              key={path}
              id={`sidebar-link-${label.replace(/\s+/g, '-').toLowerCase()}`}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(path)}
              className={`nav-link ${isActive ? 'active' : ''}`}
              style={{ marginBottom: 4, justifyContent: collapsed ? 'center' : 'flex-start' }}
              title={collapsed ? label : ''}
            >
              <Icon size={18} strokeWidth={isActive ? 2.5 : 1.8} />
              {!collapsed && <span>{label}</span>}
              {isActive && !collapsed && (
                <motion.div
                  layoutId="sidebar-indicator"
                  style={{
                    marginLeft: 'auto',
                    width: 4, height: 4,
                    borderRadius: '50%',
                    background: 'var(--color-primary)',
                  }}
                />
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Bottom brand */}
      {!collapsed && (
        <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={14} style={{ color: 'var(--color-primary)' }} />
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>GuardLens AI v2.4.1</span>
          </div>
        </div>
      )}
    </motion.aside>
  );
}
