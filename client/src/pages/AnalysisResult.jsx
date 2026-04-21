/**
 * AnalysisResult — Hybrid AI result page
 * Shows: animated gauge, verdict label, flags, AI Decision Factors,
 *        explanation text, warning box, EXIF with per-row warnings, heatmap
 */
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Shield, AlertTriangle, CheckCircle, Info, ArrowLeft,
  Download, Map, Activity, Database, Eye, Clock
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useClaims } from '../context/ClaimsContext';
import { format } from 'date-fns';

// ─────────────────────────────────────────────────────────────
// SVG Gauge — animated half-circle risk meter
// ─────────────────────────────────────────────────────────────
function FraudGauge({ score, color, animated }) {
  const radius = 80;
  const circumference = Math.PI * radius;
  const strokeWidth = 14;
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    if (!animated) return;
    let start = 0;
    const step = score / (1800 / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= score) { setDisplayScore(score); clearInterval(timer); }
      else setDisplayScore(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [score, animated]);

  const dashoffset = circumference * (1 - displayScore / 100);

  return (
    <div style={{ position: 'relative', display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
      <svg width={220} height={130} style={{ overflow: 'visible' }}>
        {/* Background track */}
        <path
          d={`M ${strokeWidth / 2 + 10} 110 A ${radius} ${radius} 0 0 1 ${220 - strokeWidth / 2 - 10} 110`}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {animated && (
          <motion.path
            d={`M ${strokeWidth / 2 + 10} 110 A ${radius} ${radius} 0 0 1 ${220 - strokeWidth / 2 - 10} 110`}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashoffset }}
            transition={{ duration: 1.8, ease: 'easeOut' }}
            style={{ filter: `drop-shadow(0 0 8px ${color}80)` }}
          />
        )}
        <text x="110" y="95" textAnchor="middle" fill={color} fontSize="38" fontWeight="900" fontFamily="Inter, sans-serif">
          {displayScore}
        </text>
        <text x="110" y="112" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="12" fontFamily="Inter, sans-serif">
          RISK SCORE
        </text>
      </svg>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// EXIF row — shows warning badge inline if flagged
// ─────────────────────────────────────────────────────────────
function ExifRow({ label, value, flagged, warnText }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
      padding: '10px 0',
      borderBottom: '1px solid rgba(255,255,255,0.04)',
      gap: 12,
    }}>
      <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500, flexShrink: 0 }}>{label}</span>
      <div style={{ textAlign: 'right' }}>
        <span style={{
          fontSize: 12, fontWeight: 600,
          color: flagged ? 'var(--color-fraud)' : 'var(--text-secondary)',
        }}>
          {flagged ? '⚠ ' : ''}{String(value)}
        </span>
        {flagged && warnText && (
          <div style={{
            fontSize: 10, color: 'var(--color-fraud)', marginTop: 2,
            background: 'rgba(255,59,59,0.08)', padding: '2px 6px',
            borderRadius: 4, border: '1px solid rgba(255,59,59,0.2)',
          }}>
            {warnText}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Verdict label configuration — includes new "Needs Review"
// ─────────────────────────────────────────────────────────────
const LABEL_CONFIG = {
  Genuine: {
    color: 'var(--color-safe)',
    bg: 'rgba(0,255,136,0.1)',
    icon: CheckCircle,
    border: 'rgba(0,255,136,0.3)',
    gaugeColor: '#00ff88',
  },
  Suspicious: {
    color: 'var(--color-suspicious)',
    bg: 'rgba(255,170,0,0.1)',
    icon: AlertTriangle,
    border: 'rgba(255,170,0,0.3)',
    gaugeColor: '#ffaa00',
  },
  Fraudulent: {
    color: 'var(--color-fraud)',
    bg: 'rgba(255,59,59,0.1)',
    icon: Shield,
    border: 'rgba(255,59,59,0.3)',
    gaugeColor: '#ff3b3b',
  },
  // ← NEW: low score but metadata anomalies detected
  'Needs Review': {
    color: '#a78bfa',
    bg: 'rgba(167,139,250,0.1)',
    icon: Eye,
    border: 'rgba(167,139,250,0.3)',
    gaugeColor: '#a78bfa',
  },
};

// ─────────────────────────────────────────────────────────────
// Flag pill component
// ─────────────────────────────────────────────────────────────
function FlagPill({ flag }) {
  const icons = {
    'Photoshop Detected': '🖌',
    'Tamper Signature Found': '🔐',
    'Metadata Inconsistency': '📋',
    'Timestamp Modified': '⏱',
  };
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '5px 12px',
        background: 'rgba(255,59,59,0.12)',
        border: '1px solid rgba(255,59,59,0.35)',
        borderRadius: 100,
        fontSize: 12, fontWeight: 600,
        color: 'var(--color-fraud)',
      }}
    >
      {icons[flag] || '⚠'} {flag}
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────
export default function AnalysisResult() {
  const { claimId } = useParams();
  const { claims } = useClaims();
  const navigate = useNavigate();
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [animated, setAnimated] = useState(false);

  const claim = claims.find(c => c.id === claimId);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 200);
    return () => clearTimeout(t);
  }, []);

  if (!claim) return (
    <AppLayout title="Analysis Result">
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>Claim not found</p>
        <button className="btn-primary" onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
      </div>
    </AppLayout>
  );

  const score = claim.fraudScore || 0;
  const label = claim.fraudLabel || 'Genuine';
  const exif = claim.aiDetails?.exif;
  const heatmapRegions = claim.aiDetails?.heatmapRegions || [];
  const anomalies = claim.aiDetails?.detectedAnomalies || [];
  const flags = claim.aiDetails?.flags || [];
  const explanation = claim.aiDetails?.explanation || '';
  const df = claim.aiDetails?.decisionFactors || {};

  const cfg = LABEL_CONFIG[label] || LABEL_CONFIG['Suspicious'];
  const hasAnomalySignals = flags.length > 0;
  const escalated = df.escalatedByMetadata; // low score but metadata triggered escalation

  return (
    <AppLayout title="AI Analysis Result">
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>

        {/* Back */}
        <motion.button
          id="result-back-btn"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => navigate(-1)}
          style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13, marginBottom: 24 }}
        >
          <ArrowLeft size={14} /> Back
        </motion.button>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}
        >
          <div>
            <code style={{ fontSize: 12, color: 'var(--color-primary)', background: 'rgba(0,212,255,0.1)', padding: '3px 10px', borderRadius: 6 }}>
              {claim.id}
            </code>
            <h1 className="section-title" style={{ marginTop: 8 }}>
              AI Analysis <span style={{ color: 'var(--color-primary)' }}>Result</span>
            </h1>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              {claim.date && format(new Date(claim.date), 'MMMM dd, yyyy')} · {claim.location}
            </p>
          </div>
          <button
            id="result-download-btn"
            className="btn-secondary"
            onClick={() => alert('Report export — enterprise feature')}
          >
            <Download size={14} /> Export Report
          </button>
        </motion.div>

        {/* ── ESCALATION BANNER (shown when low score but metadata flags exist) ── */}
        <AnimatePresence>
          {escalated && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '14px 20px',
                background: 'rgba(167,139,250,0.08)',
                border: '1px solid rgba(167,139,250,0.35)',
                borderRadius: 12,
                marginBottom: 20,
              }}
            >
              <Eye size={20} style={{ color: '#a78bfa', flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#a78bfa', marginBottom: 2 }}>
                  Low Risk Score but High Anomaly Signals → Escalated to Review
                </p>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  The AI fraud score is {score}% (below threshold), but metadata anomalies were detected.
                  The system has overridden a "Genuine" classification and escalated this claim for manual investigation.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── WARNING BOX (if any anomaly signals) ── */}
        <AnimatePresence>
          {hasAnomalySignals && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 14,
                padding: '14px 20px',
                background: 'rgba(255,59,59,0.06)',
                border: '1px solid rgba(255,59,59,0.3)',
                borderRadius: 12,
                marginBottom: 20,
              }}
            >
              <AlertTriangle size={20} style={{ color: 'var(--color-fraud)', flexShrink: 0, marginTop: 1 }} />
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-fraud)', marginBottom: 6 }}>
                  ⚠ Metadata inconsistencies detected. Claim requires manual investigation.
                </p>
                {/* Flags in a row */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {flags.map((f, i) => (
                    <FlagPill key={i} flag={f} />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 24 }}>

          {/* ── LEFT COLUMN ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Gauge + Verdict */}
            <motion.div
              className="glass-card"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              style={{ padding: 28, textAlign: 'center', border: `1px solid ${cfg.border}` }}
            >
              <p style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600, marginBottom: 16 }}>Fraud Risk Score</p>
              <FraudGauge score={score} color={cfg.gaugeColor} animated={animated} />

              {/* Verdict badge */}
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 1.5, type: 'spring' }}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 10,
                  padding: '12px 24px',
                  background: cfg.bg,
                  border: `1.5px solid ${cfg.border}`,
                  borderRadius: 100,
                  marginTop: 12,
                }}
              >
                <cfg.icon size={18} color={cfg.color} />
                <span style={{ fontSize: 18, fontWeight: 800, color: cfg.color }}>{label}</span>
              </motion.div>

              {/* Quick stats grid */}
              <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[
                  { label: 'Confidence', value: `${claim.aiDetails?.confidence || 90}%` },
                  { label: 'Process Time', value: claim.aiDetails?.processingTime || '2.1s' },
                  { label: 'AI Model', value: 'v2.4.1' },
                  { label: 'Flags', value: flags.length > 0 ? `${flags.length} detected` : 'None' },
                ].map(item => (
                  <div key={item.label} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '8px 12px' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{item.label}</div>
                    <div style={{
                      fontSize: 13, fontWeight: 700,
                      color: item.label === 'Flags' && flags.length > 0 ? 'var(--color-fraud)' : 'var(--text-primary)',
                    }}>{item.value}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* ── AI DECISION FACTORS PANEL ── */}
            <motion.div
              className="glass-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              style={{ padding: 20 }}
            >
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Activity size={15} style={{ color: 'var(--color-primary)' }} />
                AI Decision Factors
              </h3>

              {[
                {
                  icon: Database,
                  label: 'Risk Score',
                  value: `${score}% — ${score < 40 ? 'Low' : score < 70 ? 'Medium' : 'High'}`,
                  ok: score < 40,
                  bad: score >= 70,
                },
                {
                  icon: Database,
                  label: 'Metadata Status',
                  value: df.metadataStatus || exif?.metadataConsistency || '—',
                  ok: (df.metadataStatus || exif?.metadataConsistency) === 'Consistent',
                  bad: (df.metadataStatus || exif?.metadataConsistency) === 'Inconsistent',
                },
                {
                  icon: Shield,
                  label: 'Tamper Detection',
                  value: df.tamperDetected ? 'Signature FOUND' : 'Not detected',
                  ok: !df.tamperDetected,
                  bad: df.tamperDetected,
                },
                {
                  icon: Eye,
                  label: 'Software Analysis',
                  value: df.photoshopDetected ? 'Photoshop detected' : 'No suspicious software',
                  ok: !df.photoshopDetected,
                  bad: df.photoshopDetected,
                },
                {
                  icon: Clock,
                  label: 'Timestamp Integrity',
                  value: df.timestampModified ? 'MODIFIED timestamp' : 'Original timestamp',
                  ok: !df.timestampModified,
                  bad: df.timestampModified,
                },
              ].map((factor, i) => (
                <motion.div
                  key={factor.label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.07 }}
                  style={{
                    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
                    padding: '9px 0',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: factor.bad ? 'rgba(255,59,59,0.12)' : factor.ok ? 'rgba(0,255,136,0.1)' : 'rgba(255,170,0,0.1)',
                    }}>
                      <factor.icon size={13} color={factor.bad ? 'var(--color-fraud)' : factor.ok ? 'var(--color-safe)' : 'var(--color-suspicious)'} />
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>{factor.label}</span>
                  </div>
                  <span style={{
                    fontSize: 12, fontWeight: 700, textAlign: 'right',
                    color: factor.bad ? 'var(--color-fraud)' : factor.ok ? 'var(--color-safe)' : 'var(--color-suspicious)',
                    maxWidth: '50%',
                  }}>
                    {factor.value}
                  </span>
                </motion.div>
              ))}
            </motion.div>

            {/* ── AI EXPLANATION TEXT ── */}
            {explanation && (
              <motion.div
                className="glass-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                style={{
                  padding: 18,
                  border: `1px solid ${cfg.border}`,
                  background: `${cfg.bg}`,
                }}
              >
                <h3 style={{ fontSize: 13, fontWeight: 700, color: cfg.color, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Info size={13} /> AI Explanation
                </h3>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                  {explanation}
                </p>
              </motion.div>
            )}

            {/* ── SCORE-BASED ANOMALIES ── */}
            {anomalies.length > 0 && (
              <motion.div
                className="glass-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
                style={{ padding: 20, border: '1px solid rgba(255,59,59,0.2)' }}
              >
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, color: 'var(--color-fraud)' }}>
                  ⚠ Visual Forensics Findings
                </h3>
                {anomalies.map((anomaly, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 10 }}
                  >
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--color-fraud)', marginTop: 6, flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{anomaly}</span>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Media with heatmap */}
            <motion.div
              className="glass-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              style={{ padding: 20 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700 }}>📷 Evidence Media</h3>
                {heatmapRegions.length > 0 && (
                  <button
                    id="result-toggle-heatmap-btn"
                    onClick={() => setShowHeatmap(h => !h)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      background: showHeatmap ? 'rgba(255,59,59,0.12)' : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${showHeatmap ? 'rgba(255,59,59,0.3)' : 'rgba(255,255,255,0.1)'}`,
                      borderRadius: 8, padding: '5px 12px',
                      color: showHeatmap ? 'var(--color-fraud)' : 'var(--text-secondary)',
                      fontSize: 12, fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    <Map size={12} />
                    {showHeatmap ? 'Hide' : 'Show'} Heatmap
                  </button>
                )}
              </div>

              <div style={{ position: 'relative', background: '#080810', borderRadius: 10, overflow: 'hidden' }}>
                {claim.previewUrl ? (
                  claim.mediaType === 'video' ? (
                    <video src={claim.previewUrl} controls style={{ width: '100%', maxHeight: 300, objectFit: 'contain' }} />
                  ) : (
                    <img src={claim.previewUrl} alt="Claim media" style={{ width: '100%', maxHeight: 300, objectFit: 'contain' }} />
                  )
                ) : (
                  <div style={{ height: 220, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                    <div style={{ width: 60, height: 60, background: 'rgba(255,255,255,0.05)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Info size={28} style={{ color: 'var(--text-muted)' }} />
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{claim.mediaName || 'Media file analyzed'}</p>
                  </div>
                )}

                {/* Heatmap overlays */}
                <AnimatePresence>
                  {showHeatmap && heatmapRegions.map(region => (
                    <motion.div
                      key={region.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: region.id * 0.2 }}
                      className="heatmap-overlay"
                      style={{
                        left: `${region.x}%`,
                        top: `${region.y}%`,
                        width: `${region.width}%`,
                        height: `${region.height}%`,
                      }}
                    >
                      <div style={{
                        position: 'absolute', top: -24, left: 0,
                        background: 'rgba(255,59,59,0.9)',
                        padding: '2px 6px', borderRadius: 4,
                        fontSize: 10, fontWeight: 700, color: '#fff',
                        whiteSpace: 'nowrap',
                      }}>
                        {region.label} ({region.confidence}%)
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
              {heatmapRegions.length > 0 && showHeatmap && (
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10, textAlign: 'center' }}>
                  🔴 Red boxes indicate regions with high manipulation probability
                </p>
              )}
            </motion.div>

            {/* ── EXIF Metadata with per-field warnings ── */}
            {exif && (
              <motion.div
                className="glass-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                style={{ padding: 20 }}
              >
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>🔍 EXIF Metadata Analysis</h3>

                <ExifRow label="Camera Model" value={exif.camera} />
                <ExifRow
                  label="Software Used"
                  value={exif.software}
                  flagged={exif.software?.toLowerCase().includes('photoshop')}
                  warnText={exif.software?.toLowerCase().includes('photoshop') ? 'Photoshop detected — possible manipulation' : null}
                />
                <ExifRow label="Original Timestamp" value={exif.originalTimestamp} />
                <ExifRow
                  label="Last Modified Timestamp"
                  value={exif.modifiedTimestamp}
                  flagged={exif.timestampModified}
                  warnText={exif.timestampModified ? 'Timestamp has been modified from original' : null}
                />
                <ExifRow label="GPS Coordinates" value={exif.gps} />
                <ExifRow label="Resolution" value={exif.resolution} />
                <ExifRow label="File Size" value={exif.fileSize} />
                <ExifRow label="ISO Speed" value={exif.iso} />
                <ExifRow label="Focal Length" value={exif.focalLength} />
                <ExifRow label="Flash Used" value={exif.flashUsed ? 'Yes' : 'No'} />
                <ExifRow label="Color Space" value={exif.colorSpace || 'sRGB'} />
                <ExifRow
                  label="Metadata Consistency"
                  value={exif.metadataConsistency}
                  flagged={exif.metadataConsistency === 'Inconsistent'}
                  warnText={exif.metadataConsistency === 'Inconsistent' ? 'Fields conflict with recorded capture conditions' : null}
                />
                <ExifRow
                  label="Tamper Signature"
                  value={exif.tamperedSignature ? 'DETECTED' : 'Not detected'}
                  flagged={exif.tamperedSignature}
                  warnText={exif.tamperedSignature ? 'File headers contain manipulation signature' : null}
                />

                {/* Summary verdict banner */}
                <div style={{
                  marginTop: 14, padding: '12px 16px',
                  background: hasAnomalySignals ? 'rgba(255,59,59,0.07)' : 'rgba(0,255,136,0.06)',
                  border: `1px solid ${hasAnomalySignals ? 'rgba(255,59,59,0.25)' : 'rgba(0,255,136,0.2)'}`,
                  borderRadius: 10,
                }}>
                  <p style={{
                    fontSize: 12,
                    color: hasAnomalySignals ? 'var(--color-fraud)' : 'var(--color-safe)',
                    fontWeight: 600,
                    lineHeight: 1.6,
                  }}>
                    {hasAnomalySignals
                      ? `⚠ ${flags.length} metadata anomal${flags.length === 1 ? 'y' : 'ies'} detected (${flags.join(', ')}). These signals override the raw fraud score and require manual verification.`
                      : '✓ Metadata appears consistent with original capture conditions. No manipulation signatures found.'}
                  </p>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
