/**
 * AdminPanel — Investigator panel: flagged claims, detailed view modal, approve/reject
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, CheckCircle, XCircle, Eye, AlertTriangle, FileText, User, MapPin, Calendar, MessageSquare, Image, Video } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useClaims } from '../context/ClaimsContext';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

function getRiskColor(score) {
  if (score > 70) return 'var(--color-fraud)';
  if (score > 40) return 'var(--color-suspicious)';
  return 'var(--color-safe)';
}

export default function AdminPanel() {
  const { claims, updateClaim } = useClaims();
  const [search, setSearch] = useState('');
  const [labelFilter, setLabelFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [processing, setProcessing] = useState(false);

  const filtered = claims.filter(c => {
    const q = search.toLowerCase();
    const matchSearch = !search || c.id.toLowerCase().includes(q) || c.userName?.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q);
    const matchLabel = labelFilter === 'all' || c.fraudLabel === labelFilter || c.status === labelFilter;
    return matchSearch && matchLabel;
  });

  const openDetail = (claim) => {
    setSelected(claim);
    setNote(claim.adminNotes || '');
  };

  const handleDecision = async (status) => {
    if (!selected) return;
    setProcessing(true);
    await new Promise(r => setTimeout(r, 800));
    updateClaim(selected.id, { status, adminNotes: note });
    toast.success(`Claim ${status === 'approved' ? 'Approved ✓' : 'Rejected ✗'}`);
    setSelected(null);
    setProcessing(false);
  };

  const saveNote = () => {
    if (!selected) return;
    updateClaim(selected.id, { adminNotes: note });
    toast.success('Note saved');
  };

  return (
    <AppLayout title="Investigator Panel">
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: 28 }}
        >
          <h1 className="section-title">
            ⚡ <span style={{ color: 'var(--color-primary)' }}>Investigator</span> Panel
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 6 }}>
            Review flagged claims, analyze AI findings, and make final decisions.
          </p>
        </motion.div>

        {/* Filters */}
        <motion.div
          className="glass-card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ padding: '14px 18px', marginBottom: 20, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}
        >
          <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              id="admin-search-input"
              className="form-input"
              style={{ paddingLeft: 36, height: 38 }}
              placeholder="Search claimants, IDs..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          {['all', 'Fraudulent', 'Suspicious', 'Genuine', 'review', 'approved', 'flagged'].map(f => (
            <button
              key={f}
              id={`admin-filter-${f}-btn`}
              onClick={() => setLabelFilter(f)}
              style={{
                padding: '6px 12px', fontSize: 12, fontWeight: 600,
                borderRadius: 8,
                background: labelFilter === f ? 'rgba(0,212,255,0.15)' : 'rgba(255,255,255,0.04)',
                border: labelFilter === f ? '1px solid rgba(0,212,255,0.35)' : '1px solid var(--border-glass)',
                color: labelFilter === f ? 'var(--color-primary)' : 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              {f === 'all' ? 'All Claims' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
          <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--text-muted)' }}>
            {filtered.length} results
          </span>
        </motion.div>

        {/* Claims grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 18 }}>
          {filtered.map((claim, idx) => (
            <motion.div
              key={claim.id}
              className="glass-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              {/* Top row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <code style={{ fontSize: 11, color: 'var(--color-primary)', background: 'rgba(0,212,255,0.1)', padding: '2px 8px', borderRadius: 4 }}>
                    {claim.id}
                  </code>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
                    <User size={12} style={{ color: 'var(--text-muted)' }} />
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{claim.userName}</span>
                  </div>
                </div>
                {/* Risk score circle */}
                <div style={{
                  width: 52, height: 52,
                  borderRadius: '50%',
                  background: `${getRiskColor(claim.fraudScore)}15`,
                  border: `2px solid ${getRiskColor(claim.fraudScore)}40`,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                }}>
                  <span style={{ fontSize: 15, fontWeight: 900, color: getRiskColor(claim.fraudScore), lineHeight: 1 }}>
                    {claim.fraudScore}
                  </span>
                  <span style={{ fontSize: 8, color: 'var(--text-muted)', letterSpacing: 0.5 }}>RISK</span>
                </div>
              </div>

              {/* Description */}
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {claim.description}
              </p>

              {/* Metadata */}
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-muted)' }}>
                  <Calendar size={11} />
                  {claim.date ? format(new Date(claim.date), 'MMM d, yyyy') : '—'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-muted)' }}>
                  <MapPin size={11} />
                  <span style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {claim.location || 'Unknown'}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-muted)' }}>
                  {claim.mediaType === 'video' ? <Video size={11} /> : <Image size={11} />}
                  {claim.mediaType || 'image'}
                </div>
              </div>

              {/* Labels row */}
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className={`badge ${
                  claim.fraudLabel === 'Fraudulent' ? 'badge-fraudulent' :
                  claim.fraudLabel === 'Suspicious' ? 'badge-suspicious' : 'badge-genuine'
                }`}>
                  {claim.fraudLabel || 'Pending'}
                </span>
                <span className={`badge ${
                  claim.status === 'approved' ? 'badge-approved' :
                  claim.status === 'flagged' ? 'badge-fraudulent' :
                  claim.status === 'review' ? 'badge-review' : 'badge-pending'
                }`}>
                  {claim.status}
                </span>
              </div>

              {/* Notes preview */}
              {claim.adminNotes && (
                <div style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 8, borderLeft: '2px solid rgba(0,212,255,0.3)' }}>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>{claim.adminNotes}</p>
                </div>
              )}

              {/* Actions */}
              <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                <button
                  id={`admin-investigate-${claim.id}-btn`}
                  className="btn-secondary"
                  style={{ flex: 1, padding: '8px 12px', fontSize: 12 }}
                  onClick={() => openDetail(claim)}
                >
                  <Eye size={13} /> Investigate
                </button>
                {claim.status !== 'approved' && (
                  <button
                    id={`admin-quick-approve-${claim.id}-btn`}
                    className="btn-success"
                    style={{ padding: '8px 14px', fontSize: 12 }}
                    onClick={() => { updateClaim(claim.id, { status: 'approved' }); toast.success(`${claim.id} approved`); }}
                  >
                    <CheckCircle size={13} />
                  </button>
                )}
                {claim.status !== 'flagged' && (
                  <button
                    id={`admin-quick-reject-${claim.id}-btn`}
                    className="btn-danger"
                    style={{ padding: '8px 14px', fontSize: 12 }}
                    onClick={() => { updateClaim(claim.id, { status: 'flagged' }); toast.error(`${claim.id} rejected`); }}
                  >
                    <XCircle size={13} />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '80px 20px' }}>
            <FileText size={48} style={{ color: 'var(--text-muted)', marginBottom: 16, display: 'block', margin: '0 auto 16px' }} />
            <p style={{ color: 'var(--text-secondary)', fontSize: 15, fontWeight: 500 }}>No claims match your filters</p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="glass-panel"
              style={{ width: '100%', maxWidth: 680, maxHeight: '90vh', overflowY: 'auto', padding: 32 }}
            >
              {/* Modal header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                <div>
                  <code style={{ fontSize: 12, color: 'var(--color-primary)', background: 'rgba(0,212,255,0.1)', padding: '3px 10px', borderRadius: 6 }}>
                    {selected.id}
                  </code>
                  <h2 style={{ fontSize: 20, fontWeight: 800, marginTop: 8 }}>Claim Investigation</h2>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>{selected.userName}</p>
                </div>
                <button id="admin-modal-close-btn" onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <X size={20} />
                </button>
              </div>

              {/* Risk score highlight */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 20,
                padding: 20,
                background: `${getRiskColor(selected.fraudScore)}10`,
                border: `1px solid ${getRiskColor(selected.fraudScore)}30`,
                borderRadius: 12,
                marginBottom: 24,
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 44, fontWeight: 900, color: getRiskColor(selected.fraudScore), lineHeight: 1 }}>
                    {selected.fraudScore}%
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>FRAUD RISK</div>
                </div>
                <div>
                  <span className={`badge ${selected.fraudLabel === 'Fraudulent' ? 'badge-fraudulent' : selected.fraudLabel === 'Suspicious' ? 'badge-suspicious' : 'badge-genuine'}`} style={{ fontSize: 14 }}>
                    {selected.fraudLabel}
                  </span>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.6 }}>
                    AI Confidence: {selected.aiDetails?.confidence || 90}% · Processed in {selected.aiDetails?.processingTime || '2.1s'}
                  </p>
                  {selected.aiDetails?.detectedAnomalies?.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      {selected.aiDetails.detectedAnomalies.map((a, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--color-fraud)', marginBottom: 2 }}>
                          <AlertTriangle size={10} /> {a}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Claim details */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                {[
                  { icon: Calendar, label: 'Incident Date', value: selected.date ? format(new Date(selected.date), 'MMM dd, yyyy') : '—' },
                  { icon: MapPin, label: 'Location', value: selected.location || '—' },
                  { icon: FileText, label: 'Media File', value: selected.mediaName || '—' },
                  { icon: User, label: 'Claimant', value: selected.userName },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <Icon size={12} style={{ color: 'var(--text-muted)' }} />
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }}>{label}</span>
                    </div>
                    <span style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{value}</span>
                  </div>
                ))}
              </div>

              <div style={{ marginBottom: 20 }}>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5, marginBottom: 8 }}>Description</p>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.8, padding: '12px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}>
                  {selected.description}
                </p>
              </div>

              {/* Media preview */}
              {selected.previewUrl && (
                <div style={{ marginBottom: 20 }}>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5, marginBottom: 8 }}>Media Evidence</p>
                  {selected.mediaType === 'video'
                    ? <video src={selected.previewUrl} controls style={{ width: '100%', borderRadius: 10, maxHeight: 240 }} />
                    : <img src={selected.previewUrl} alt="Evidence" style={{ width: '100%', borderRadius: 10, objectFit: 'contain', maxHeight: 240, background: '#0a0a1a' }} />
                  }
                </div>
              )}

              {/* Admin notes */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <MessageSquare size={13} style={{ color: 'var(--text-muted)' }} />
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }}>Investigation Notes</span>
                </div>
                <textarea
                  id="admin-notes-input"
                  className="form-input"
                  rows={3}
                  placeholder="Add investigation notes, findings, or reasons for decision..."
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  style={{ resize: 'vertical', marginBottom: 8 }}
                />
                <button id="admin-save-note-btn" className="btn-secondary" style={{ fontSize: 12, padding: '6px 14px' }} onClick={saveNote}>
                  Save Note
                </button>
              </div>

              {/* Decision buttons */}
              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  id="admin-modal-approve-btn"
                  className="btn-success"
                  style={{ flex: 1, padding: '14px', fontSize: 15, fontWeight: 700 }}
                  disabled={processing}
                  onClick={() => handleDecision('approved')}
                >
                  {processing ? (
                    <div style={{ width: 16, height: 16, border: '2px solid rgba(0,255,136,0.3)', borderTopColor: 'var(--color-safe)', borderRadius: '50%', animation: 'rotate 0.6s linear infinite', margin: '0 auto' }} />
                  ) : (
                    <><CheckCircle size={16} /> Approve Claim</>
                  )}
                </button>
                <button
                  id="admin-modal-reject-btn"
                  className="btn-danger"
                  style={{ flex: 1, padding: '14px', fontSize: 15, fontWeight: 700 }}
                  disabled={processing}
                  onClick={() => handleDecision('flagged')}
                >
                  {processing ? (
                    <div style={{ width: 16, height: 16, border: '2px solid rgba(255,59,59,0.3)', borderTopColor: 'var(--color-fraud)', borderRadius: '50%', animation: 'rotate 0.6s linear infinite', margin: '0 auto' }} />
                  ) : (
                    <><XCircle size={16} /> Reject Claim</>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
