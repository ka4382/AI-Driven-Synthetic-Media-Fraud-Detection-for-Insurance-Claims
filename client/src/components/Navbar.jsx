/**
 * Navbar — Top navigation for authenticated users
 */
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Shield, Bell, LogOut, User, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar({ title = 'Dashboard' }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        height: 64,
        background: 'rgba(13, 17, 23, 0.8)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(20px)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      {/* Logo + Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36,
            background: 'linear-gradient(135deg, #00d4ff, #0066aa)',
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 20px rgba(0,212,255,0.3)',
          }}>
            <Shield size={18} color="#000" strokeWidth={2.5} />
          </div>
          <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-primary)' }}>
            GuardLens<span style={{ color: 'var(--color-primary)' }}> AI</span>
          </span>
        </div>
        <div style={{ width: 1, height: 20, background: 'var(--border-glass)' }} />
        <span style={{ fontSize: 14, color: 'var(--text-secondary)', fontWeight: 500 }}>{title}</span>
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Role badge */}
        <span className={`badge ${isAdmin ? 'badge-review' : 'badge-approved'}`} style={{ fontSize: 11 }}>
          {isAdmin ? '⚡ Admin' : '👤 Customer'}
        </span>

        {/* Notification bell */}
        <button
          id="navbar-notifications-btn"
          style={{
            width: 36, height: 36,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid var(--border-glass)',
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: 'var(--text-secondary)',
            position: 'relative',
          }}
          onClick={() => toast('No new notifications', { icon: '🔔' })}
        >
          <Bell size={15} />
          <span style={{
            position: 'absolute', top: 5, right: 5,
            width: 6, height: 6,
            background: '#ff3b3b',
            borderRadius: '50%',
          }} />
        </button>

        {/* User menu */}
        <div style={{ position: 'relative' }}>
          <button
            id="navbar-user-menu-btn"
            onClick={() => setShowMenu(m => !m)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '6px 12px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--border-glass)',
              borderRadius: 8,
              cursor: 'pointer',
              color: 'var(--text-primary)',
            }}
          >
            <div style={{
              width: 26, height: 26,
              background: 'linear-gradient(135deg, #00d4ff, #6366f1)',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 700, color: '#fff',
            }}>
              {user?.name?.charAt(0) || 'U'}
            </div>
            <span style={{ fontSize: 13, fontWeight: 500, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name}
            </span>
            <ChevronDown size={13} style={{ color: 'var(--text-secondary)', transform: showMenu ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </button>

          {showMenu && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              style={{
                position: 'absolute', top: '110%', right: 0,
                background: '#0d1117',
                border: '1px solid var(--border-glass)',
                borderRadius: 12,
                padding: 8,
                minWidth: 180,
                zIndex: 200,
                boxShadow: '0 16px 40px rgba(0,0,0,0.6)',
              }}
            >
              <div style={{ padding: '8px 12px 12px', borderBottom: '1px solid var(--border-glass)' }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{user?.name}</p>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{user?.email}</p>
              </div>
              <button
                id="navbar-logout-btn"
                onClick={handleLogout}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  width: '100%', padding: '10px 12px', marginTop: 4,
                  background: 'transparent',
                  border: 'none', borderRadius: 8,
                  color: '#ff3b3b', fontSize: 13, fontWeight: 500,
                  cursor: 'pointer',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,59,59,0.1)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </motion.nav>
  );
}
