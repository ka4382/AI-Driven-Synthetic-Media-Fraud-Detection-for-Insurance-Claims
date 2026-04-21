/**
 * AuthPage — Login/Register with role selection, forgot password modal
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Shield, Mail, Lock, User, Eye, EyeOff, ArrowLeft, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ROLES = [
  { id: 'customer', label: 'Customer', desc: 'Submit & track claims', emoji: '👤' },
  { id: 'admin', label: 'Admin / Investigator', desc: 'Review flagged cases', emoji: '⚡' },
];

export default function AuthPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [role, setRole] = useState('customer');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const update = (field, val) => setForm(f => ({ ...f, [field]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);

    const result = mode === 'login'
      ? await login(form.email, form.password)
      : await register(form.name, form.email, form.password, role);

    setLoading(false);

    if (result.success) {
      toast.success(mode === 'login' ? 'Welcome back!' : 'Account created!');
      navigate(result.user.role === 'admin' ? '/admin' : '/dashboard');
    } else {
      toast.error(result.error || 'Authentication failed');
    }
  };

  const fillDemo = (r) => {
    if (r === 'admin') setForm({ name: 'Admin Ray', email: 'admin@demo.com', password: 'admin123' });
    else setForm({ name: 'Alice Johnson', email: 'alice@demo.com', password: 'password' });
    setRole(r);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'var(--bg-primary)',
    }}>
      {/* Left panel — branding */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        style={{
          flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center',
          padding: '60px 80px',
          background: 'radial-gradient(ellipse at 30% 50%, rgba(0,212,255,0.1) 0%, transparent 70%)',
          position: 'relative', overflow: 'hidden',
        }}
      >
        {/* Grid background */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'linear-gradient(rgba(0,212,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.04) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40 }}>
            <div style={{
              width: 48, height: 48,
              background: 'linear-gradient(135deg, #00d4ff, #0066aa)',
              borderRadius: 14,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 30px rgba(0,212,255,0.4)',
            }}>
              <Shield size={24} color="#000" strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: 22, fontWeight: 800 }}>
              Guard<span style={{ color: 'var(--color-primary)' }}>Lens AI</span>
            </span>
          </div>

          <h1 style={{ fontSize: 40, fontWeight: 900, letterSpacing: -1.5, lineHeight: 1.15, marginBottom: 20 }}>
            Stop Insurance<br />
            <span className="neon-text">Fraud at the Source</span>
          </h1>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.8, maxWidth: 420, marginBottom: 48 }}>
            AI-powered forensic analysis detects manipulated media, deepfakes, and fabricated evidence before claims are processed.
          </p>

          {/* Feature bullets */}
          {['94.7% detection accuracy', 'Real-time fraud risk scoring', 'Court-admissible AI evidence reports'].map(f => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(0,255,136,0.15)', border: '1px solid rgba(0,255,136,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span style={{ fontSize: 10, color: 'var(--color-safe)' }}>✓</span>
              </div>
              <span style={{ fontSize: 14, color: 'var(--text-secondary)', fontWeight: 500 }}>{f}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Right panel — form */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        style={{
          width: 480,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '60px 48px',
          borderLeft: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(13,17,23,0.7)',
          backdropFilter: 'blur(40px)',
        }}
      >
        {/* Back to home */}
        <button
          id="auth-back-home-btn"
          onClick={() => navigate('/')}
          style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13, marginBottom: 40 }}
        >
          <ArrowLeft size={14} /> Back to Home
        </button>

        {/* Toggle */}
        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: 4, marginBottom: 32 }}>
          {['login', 'register'].map(m => (
            <button
              key={m}
              id={`auth-tab-${m}-btn`}
              onClick={() => setMode(m)}
              style={{
                flex: 1, padding: '10px',
                background: mode === m ? 'rgba(0,212,255,0.15)' : 'transparent',
                border: mode === m ? '1px solid rgba(0,212,255,0.3)' : '1px solid transparent',
                borderRadius: 10,
                color: mode === m ? 'var(--color-primary)' : 'var(--text-secondary)',
                fontWeight: 600, fontSize: 14,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {m === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          ))}
        </div>

        <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 8 }}>
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h2>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 28 }}>
          {mode === 'login' ? 'Sign in to your GuardLens AI account' : 'Join 200+ insurance carriers worldwide'}
        </p>

        {/* Quick fills for demo */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          <button id="auth-demo-customer-btn" onClick={() => { setMode('login'); fillDemo('customer'); }} style={{ flex: 1, padding: '8px', background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.2)', borderRadius: 8, color: 'var(--color-safe)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
            👤 Demo Customer
          </button>
          <button id="auth-demo-admin-btn" onClick={() => { setMode('login'); fillDemo('admin'); }} style={{ flex: 1, padding: '8px', background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, color: 'var(--color-primary)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
            ⚡ Demo Admin
          </button>
        </div>

        <form id="auth-form" onSubmit={handleSubmit}>
          {/* Role selector (register only) */}
          {mode === 'register' && (
            <div style={{ marginBottom: 20 }}>
              <label className="form-label">Select Role</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {ROLES.map(r => (
                  <button
                    key={r.id}
                    type="button"
                    id={`auth-role-${r.id}-btn`}
                    onClick={() => setRole(r.id)}
                    style={{
                      padding: '12px 14px',
                      background: role === r.id ? 'rgba(0,212,255,0.12)' : 'rgba(255,255,255,0.03)',
                      border: role === r.id ? '1px solid rgba(0,212,255,0.4)' : '1px solid var(--border-glass)',
                      borderRadius: 10,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ fontSize: 18, marginBottom: 4 }}>{r.emoji}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: role === r.id ? 'var(--color-primary)' : 'var(--text-primary)' }}>{r.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{r.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Name (register only) */}
          <AnimatePresence>
            {mode === 'register' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ marginBottom: 16, overflow: 'hidden' }}
              >
                <label className="form-label">Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="auth-name-input"
                    className="form-input"
                    style={{ paddingLeft: 40 }}
                    placeholder="John Smith"
                    value={form.name}
                    onChange={e => update('name', e.target.value)}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Email */}
          <div style={{ marginBottom: 16 }}>
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="auth-email-input"
                className="form-input"
                style={{ paddingLeft: 40 }}
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => update('email', e.target.value)}
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: 8 }}>
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="auth-password-input"
                className="form-input"
                style={{ paddingLeft: 40, paddingRight: 44 }}
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={e => update('password', e.target.value)}
              />
              <button
                type="button"
                id="auth-toggle-password-btn"
                onClick={() => setShowPassword(p => !p)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {mode === 'login' && (
            <div style={{ textAlign: 'right', marginBottom: 24 }}>
              <button
                id="auth-forgot-password-btn"
                type="button"
                onClick={() => setShowForgot(true)}
                style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}
              >
                Forgot password?
              </button>
            </div>
          )}

          <button
            id="auth-submit-btn"
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ width: '100%', marginTop: mode === 'register' ? 24 : 0, padding: '14px', fontSize: 15, opacity: loading ? 0.7 : 1 }}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 16, height: 16, border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#000', borderRadius: '50%', animation: 'rotate 0.6s linear infinite' }} />
                {mode === 'login' ? 'Signing in...' : 'Creating account...'}
              </span>
            ) : (
              mode === 'login' ? 'Sign In' : 'Create Account'
            )}
          </button>
        </form>
      </motion.div>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {showForgot && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowForgot(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="glass-panel"
              style={{ width: 420, padding: 36 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <h3 style={{ fontSize: 20, fontWeight: 700 }}>Reset Password</h3>
                <button id="forgot-close-btn" onClick={() => setShowForgot(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
              </div>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 20, lineHeight: 1.7 }}>
                Enter your email address and we'll send you a link to reset your password.
              </p>
              <input id="forgot-email-input" className="form-input" type="email" placeholder="your@email.com" style={{ marginBottom: 16 }} />
              <button id="forgot-send-btn" className="btn-primary" style={{ width: '100%' }} onClick={() => { toast.success('Reset link sent! (Demo mode)'); setShowForgot(false); }}>
                Send Reset Link
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
