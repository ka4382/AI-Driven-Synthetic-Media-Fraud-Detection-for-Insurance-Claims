/**
 * CustomerDashboard — Stats, recent claims, quick actions for customers
 */
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FileText, CheckCircle, Clock, AlertTriangle, Plus, ArrowRight } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import StatCard from '../components/StatCard';
import { useClaims } from '../context/ClaimsContext';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

function getRiskColor(score) {
  if (score > 70) return 'var(--color-fraud)';
  if (score > 40) return 'var(--color-suspicious)';
  return 'var(--color-safe)';
}

function StatusBadge({ status }) {
  const map = {
    approved: 'badge-approved',
    review: 'badge-review',
    flagged: 'badge-fraudulent',
    pending: 'badge-pending',
  };
  const labels = { approved: 'Approved', review: 'Under Review', flagged: 'Flagged', pending: 'Pending' };
  return <span className={`badge ${map[status] || 'badge-pending'}`}>{labels[status] || status}</span>;
}

export default function CustomerDashboard() {
  const { getUserClaims, getStats } = useClaims();
  const { user } = useAuth();
  const navigate = useNavigate();
  const stats = getStats();
  const recentClaims = getUserClaims().slice(0, 5);

  const STAT_ITEMS = [
    { icon: FileText, label: 'Total Claims', value: stats.total, color: 'var(--color-primary)' },
    { icon: CheckCircle, label: 'Approved', value: stats.approved, color: 'var(--color-safe)' },
    { icon: Clock, label: 'Under Review', value: stats.review, color: 'var(--color-suspicious)' },
    { icon: AlertTriangle, label: 'Flagged', value: stats.flagged, color: 'var(--color-fraud)' },
  ];

  return (
    <AppLayout title="Dashboard">
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}
        >
          <div>
            <h1 className="section-title">
              Welcome back, <span style={{ color: 'var(--color-primary)' }}>{user?.name?.split(' ')[0]}</span> 👋
            </h1>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 6 }}>
              Here's an overview of your insurance claims and their AI analysis status.
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            id="dashboard-new-claim-btn"
            className="btn-primary"
            onClick={() => navigate('/submit')}
          >
            <Plus size={16} /> Submit New Claim
          </motion.button>
        </motion.div>

        {/* Stat cards */}
        <div className="grid-stats" style={{ marginBottom: 40 }}>
          {STAT_ITEMS.map((s, i) => (
            <StatCard key={s.label} {...s} index={i} />
          ))}
        </div>

        {/* Recent Claims */}
        <motion.div
          className="glass-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{ padding: 0, overflow: 'hidden' }}
        >
          <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)' }}>Recent Claims</h2>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>Your latest submitted claims and analysis results</p>
            </div>
            <button
              id="dashboard-view-all-btn"
              onClick={() => navigate('/history')}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
            >
              View All <ArrowRight size={13} />
            </button>
          </div>

          {recentClaims.length === 0 ? (
            <div style={{ padding: '60px 24px', textAlign: 'center' }}>
              <FileText size={40} style={{ color: 'var(--text-muted)', marginBottom: 16 }} />
              <p style={{ color: 'var(--text-secondary)', fontSize: 15, fontWeight: 500 }}>No claims submitted yet</p>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 20 }}>Submit your first claim to get started</p>
              <button id="dashboard-first-claim-btn" className="btn-primary" onClick={() => navigate('/submit')}>
                <Plus size={14} /> Submit First Claim
              </button>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Claim ID</th>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Risk Score</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {recentClaims.map((claim, idx) => (
                  <motion.tr
                    key={claim.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * idx }}
                  >
                    <td>
                      <code style={{ fontSize: 12, color: 'var(--color-primary)', background: 'rgba(0,212,255,0.08)', padding: '2px 8px', borderRadius: 4 }}>
                        {claim.id}
                      </code>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                      {claim.date ? format(new Date(claim.date), 'MMM dd, yyyy') : '—'}
                    </td>
                    <td style={{ maxWidth: 250 }}>
                      <span style={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontSize: 13 }}>
                        {claim.description}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ flex: 1, maxWidth: 80 }}>
                          <div className="progress-bar">
                            <motion.div
                              className="progress-fill"
                              initial={{ width: 0 }}
                              animate={{ width: `${claim.fraudScore || 0}%` }}
                              transition={{ delay: 0.2 + idx * 0.05, duration: 1 }}
                              style={{ background: getRiskColor(claim.fraudScore || 0) }}
                            />
                          </div>
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 700, color: getRiskColor(claim.fraudScore || 0), minWidth: 36 }}>
                          {claim.fraudScore || 0}%
                        </span>
                      </div>
                    </td>
                    <td><StatusBadge status={claim.status} /></td>
                    <td>
                      <button
                        id={`claim-view-${claim.id}-btn`}
                        onClick={() => navigate(`/result/${claim.id}`)}
                        style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600 }}
                      >
                        View <ArrowRight size={12} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>
      </div>
    </AppLayout>
  );
}
