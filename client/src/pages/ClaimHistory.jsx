/**
 * ClaimHistory — Filterable, sortable table of all user claims
 */
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, ArrowRight, FileText, SortAsc, SortDesc } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useClaims } from '../context/ClaimsContext';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

function StatusBadge({ status }) {
  const map = {
    approved: { cls: 'badge-approved', label: 'Approved' },
    review: { cls: 'badge-review', label: 'Under Review' },
    flagged: { cls: 'badge-fraudulent', label: 'Flagged' },
    pending: { cls: 'badge-pending', label: 'Pending' },
  };
  const cfg = map[status] || { cls: 'badge-pending', label: status };
  return <span className={`badge ${cfg.cls}`}>{cfg.label}</span>;
}

function getRiskColor(score) {
  if (score > 70) return 'var(--color-fraud)';
  if (score > 40) return 'var(--color-suspicious)';
  return 'var(--color-safe)';
}

const ITEMS_PER_PAGE = 8;

export default function ClaimHistory() {
  const { getUserClaims } = useClaims();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const allClaims = getUserClaims();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);

  const toggleSort = (field) => {
    if (sortBy === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(field); setSortDir('desc'); }
    setPage(1);
  };

  const filtered = useMemo(() => {
    let result = [...allClaims];
    // Search
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(c =>
        c.id.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q) ||
        c.location?.toLowerCase().includes(q)
      );
    }
    // Status filter
    if (statusFilter !== 'all') result = result.filter(c => c.status === statusFilter);
    // Sort
    result.sort((a, b) => {
      let va, vb;
      if (sortBy === 'date') { va = new Date(a.submittedAt || a.date); vb = new Date(b.submittedAt || b.date); }
      else if (sortBy === 'score') { va = a.fraudScore || 0; vb = b.fraudScore || 0; }
      else if (sortBy === 'status') { va = a.status; vb = b.status; }
      else { va = a.id; vb = b.id; }
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return result;
  }, [allClaims, search, statusFilter, sortBy, sortDir]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const SortIcon = ({ field }) => {
    if (sortBy !== field) return null;
    return sortDir === 'asc' ? <SortAsc size={12} style={{ display: 'inline', marginLeft: 4 }} /> : <SortDesc size={12} style={{ display: 'inline', marginLeft: 4 }} />;
  };

  return (
    <AppLayout title="Claim History">
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: 28 }}
        >
          <h1 className="section-title">Claim <span style={{ color: 'var(--color-primary)' }}>History</span></h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 6 }}>
            All your submitted claims with AI analysis results and status updates.
          </p>
        </motion.div>

        {/* Filters */}
        <motion.div
          className="glass-card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ padding: '16px 20px', marginBottom: 20, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}
        >
          {/* Search */}
          <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              id="history-search-input"
              className="form-input"
              style={{ paddingLeft: 36, height: 38 }}
              placeholder="Search by ID, description, location..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>

          {/* Status filter */}
          <div style={{ display: 'flex', gap: 6 }}>
            <Filter size={14} style={{ color: 'var(--text-muted)', alignSelf: 'center' }} />
            {['all', 'approved', 'review', 'flagged'].map(s => (
              <button
                key={s}
                id={`history-filter-${s}-btn`}
                onClick={() => { setStatusFilter(s); setPage(1); }}
                style={{
                  padding: '6px 14px',
                  background: statusFilter === s ? 'rgba(0,212,255,0.15)' : 'rgba(255,255,255,0.04)',
                  border: statusFilter === s ? '1px solid rgba(0,212,255,0.35)' : '1px solid var(--border-glass)',
                  borderRadius: 8,
                  color: statusFilter === s ? 'var(--color-primary)' : 'var(--text-secondary)',
                  fontSize: 12, fontWeight: 600,
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                }}
              >
                {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>

          <span style={{ fontSize: 13, color: 'var(--text-muted)', marginLeft: 'auto' }}>
            {filtered.length} {filtered.length === 1 ? 'claim' : 'claims'}
          </span>
        </motion.div>

        {/* Table */}
        <motion.div
          className="glass-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          style={{ padding: 0, overflow: 'hidden' }}
        >
          {paginated.length === 0 ? (
            <div style={{ padding: '80px 24px', textAlign: 'center' }}>
              <FileText size={48} style={{ color: 'var(--text-muted)', marginBottom: 16 }} />
              <p style={{ color: 'var(--text-secondary)', fontSize: 16, fontWeight: 500 }}>
                {search || statusFilter !== 'all' ? 'No claims match your filters' : 'No claims yet'}
              </p>
              {!search && statusFilter === 'all' && (
                <button id="history-new-claim-btn" className="btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/submit')}>
                  Submit First Claim
                </button>
              )}
            </div>
          ) : (
            <>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>
                      <button onClick={() => toggleSort('id')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', font: 'inherit', display: 'flex', alignItems: 'center' }}>
                        Claim ID <SortIcon field="id" />
                      </button>
                    </th>
                    <th>
                      <button onClick={() => toggleSort('date')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', font: 'inherit', display: 'flex', alignItems: 'center' }}>
                        Date <SortIcon field="date" />
                      </button>
                    </th>
                    <th>Description</th>
                    <th>Location</th>
                    <th>
                      <button onClick={() => toggleSort('score')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', font: 'inherit', display: 'flex', alignItems: 'center' }}>
                        Risk Score <SortIcon field="score" />
                      </button>
                    </th>
                    <th>AI Result</th>
                    <th>
                      <button onClick={() => toggleSort('status')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', font: 'inherit', display: 'flex', alignItems: 'center' }}>
                        Status <SortIcon field="status" />
                      </button>
                    </th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((claim, idx) => (
                    <motion.tr
                      key={claim.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04 }}
                    >
                      <td>
                        <code style={{ fontSize: 12, color: 'var(--color-primary)', background: 'rgba(0,212,255,0.08)', padding: '2px 8px', borderRadius: 4 }}>
                          {claim.id}
                        </code>
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {claim.date ? format(new Date(claim.date), 'MMM dd, yyyy') : '—'}
                      </td>
                      <td style={{ maxWidth: 220 }}>
                        <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontSize: 13, lineHeight: 1.5 }}>
                          {claim.description}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {claim.location}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ width: 60 }}>
                            <div className="progress-bar">
                              <motion.div
                                className="progress-fill"
                                initial={{ width: 0 }}
                                animate={{ width: `${claim.fraudScore || 0}%` }}
                                transition={{ delay: 0.3 + idx * 0.04, duration: 0.8 }}
                                style={{ background: getRiskColor(claim.fraudScore || 0) }}
                              />
                            </div>
                          </div>
                          <span style={{ fontSize: 13, fontWeight: 700, color: getRiskColor(claim.fraudScore || 0) }}>
                            {claim.fraudScore || 0}%
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${
                          claim.fraudLabel === 'Fraudulent' ? 'badge-fraudulent' :
                          claim.fraudLabel === 'Suspicious' ? 'badge-suspicious' : 'badge-genuine'
                        }`}>
                          {claim.fraudLabel || 'Pending'}
                        </span>
                      </td>
                      <td><StatusBadge status={claim.status} /></td>
                      <td>
                        <button
                          id={`history-view-${claim.id}-btn`}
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

              {/* Pagination */}
              {totalPages > 1 && (
                <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    Page {page} of {totalPages}
                  </span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      id="history-prev-page-btn"
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="btn-secondary"
                      style={{ padding: '6px 14px', fontSize: 12, opacity: page === 1 ? 0.4 : 1 }}
                    >
                      Previous
                    </button>
                    <button
                      id="history-next-page-btn"
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="btn-secondary"
                      style={{ padding: '6px 14px', fontSize: 12, opacity: page === totalPages ? 0.4 : 1 }}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </AppLayout>
  );
}
