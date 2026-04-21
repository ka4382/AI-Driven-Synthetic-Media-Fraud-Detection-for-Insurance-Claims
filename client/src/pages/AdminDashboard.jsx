/**
 * AdminDashboard — Charts, KPIs, and fraud distribution for admins
 */
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Legend, CartesianGrid
} from 'recharts';
import { AlertTriangle, FileText, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import StatCard from '../components/StatCard';
import { useClaims } from '../context/ClaimsContext';
import { format } from 'date-fns';

const RISK_COLORS = {
  Fraudulent: '#ff3b3b',
  Suspicious: '#ffaa00',
  Genuine: '#00ff88',
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(13,17,23,0.95)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 10,
      padding: '10px 14px',
      fontSize: 13,
    }}>
      {label && <p style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</p>}
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color || 'var(--text-primary)', fontWeight: 600 }}>
          {p.name}: <span style={{ color: 'var(--text-primary)' }}>{p.value}</span>
        </p>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const { claims, getStats } = useClaims();
  const stats = getStats();
  const navigate = useNavigate();

  // Pie chart data — risk distribution
  const riskDist = [
    { name: 'Fraudulent', value: claims.filter(c => c.fraudLabel === 'Fraudulent').length },
    { name: 'Suspicious', value: claims.filter(c => c.fraudLabel === 'Suspicious').length },
    { name: 'Genuine', value: claims.filter(c => c.fraudLabel === 'Genuine').length },
  ].filter(d => d.value > 0);

  // Bar chart — claims per month (mock data)
  const monthlyData = [
    { month: 'Oct', claims: 12, fraud: 3 },
    { month: 'Nov', claims: 19, fraud: 5 },
    { month: 'Dec', claims: 15, fraud: 4 },
    { month: 'Jan', claims: 22, fraud: 8 },
    { month: 'Feb', claims: 28, fraud: 6 },
    { month: 'Mar', claims: 31, fraud: 9 },
    { month: 'Apr', claims: claims.length + 5, fraud: stats.fraudCases },
  ];

  const ADMIN_STATS = [
    { icon: AlertTriangle, label: 'Fraud Cases', value: stats.fraudCases, color: 'var(--color-fraud)' },
    { icon: FileText, label: 'Total Claims', value: stats.totalAll, color: 'var(--color-primary)' },
    { icon: Clock, label: 'Pending Review', value: stats.pendingReview, color: 'var(--color-suspicious)' },
    { icon: TrendingUp, label: 'Avg Risk Score', value: stats.avgRisk, suffix: '%', color: '#a78bfa' },
  ];

  const recentFlagged = claims.filter(c => c.status === 'flagged' || c.fraudLabel === 'Fraudulent').slice(0, 5);

  return (
    <AppLayout title="Admin Overview">
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: 32 }}
        >
          <h1 className="section-title">Admin <span style={{ color: 'var(--color-primary)' }}>Overview</span></h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 6 }}>
            Real-time fraud intelligence and claim analysis dashboard
          </p>
        </motion.div>

        {/* KPI Stats */}
        <div className="grid-stats" style={{ marginBottom: 32 }}>
          {ADMIN_STATS.map((s, i) => <StatCard key={s.label} {...s} index={i} />)}
        </div>

        {/* Charts row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 24, marginBottom: 32 }}>
          {/* Pie — Risk Distribution */}
          <motion.div
            className="glass-card"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            style={{ padding: 24 }}
          >
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Risk Distribution</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 24 }}>Claims by fraud classification</p>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={riskDist}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {riskDist.map((entry) => (
                    <Cell key={entry.name} fill={RISK_COLORS[entry.name]} opacity={0.85} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(value) => <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Bar — Monthly Claims */}
          <motion.div
            className="glass-card"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            style={{ padding: 24 }}
          >
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Claims vs Fraud Over Time</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 24 }}>Monthly claim submissions and fraud detections</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#8b949e' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#8b949e' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="claims" name="Total Claims" fill="#00d4ff" radius={[4, 4, 0, 0]} opacity={0.7} />
                <Bar dataKey="fraud" name="Fraud Cases" fill="#ff3b3b" radius={[4, 4, 0, 0]} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Flagged Claims Table */}
        <motion.div
          className="glass-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          style={{ padding: 0, overflow: 'hidden' }}
        >
          <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700 }}>⚠️ Flagged Claims</h2>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>High-risk claims requiring immediate investigation</p>
            </div>
            <button
              id="admin-view-all-flagged-btn"
              onClick={() => navigate('/admin/claims')}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
            >
              Review All <ArrowRight size={13} />
            </button>
          </div>

          {recentFlagged.length === 0 ? (
            <div style={{ padding: '40px 24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
              🎉 No flagged claims right now
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Claim ID</th>
                  <th>Claimant</th>
                  <th>Date</th>
                  <th>Risk Score</th>
                  <th>AI Result</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentFlagged.map((claim, i) => (
                  <motion.tr
                    key={claim.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.05 * i }}
                  >
                    <td>
                      <code style={{ fontSize: 12, color: 'var(--color-primary)', background: 'rgba(0,212,255,0.08)', padding: '2px 8px', borderRadius: 4 }}>
                        {claim.id}
                      </code>
                    </td>
                    <td style={{ fontSize: 13, fontWeight: 500 }}>{claim.userName}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      {claim.date ? format(new Date(claim.date), 'MMM dd, yyyy') : '—'}
                    </td>
                    <td>
                      <span style={{ fontWeight: 700, fontSize: 14, color: claim.fraudScore > 70 ? 'var(--color-fraud)' : 'var(--color-suspicious)' }}>
                        {claim.fraudScore}%
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${claim.fraudLabel === 'Fraudulent' ? 'badge-fraudulent' : 'badge-suspicious'}`}>
                        {claim.fraudLabel}
                      </span>
                    </td>
                    <td>
                      <button
                        id={`admin-review-${claim.id}-btn`}
                        onClick={() => navigate('/admin/claims')}
                        className="btn-danger"
                        style={{ padding: '6px 14px', fontSize: 12 }}
                      >
                        Investigate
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
