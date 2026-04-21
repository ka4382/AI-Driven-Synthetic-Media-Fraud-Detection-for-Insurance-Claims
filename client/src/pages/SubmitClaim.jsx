/**
 * SubmitClaim — Drag & Drop upload, form fields, AI analysis trigger
 */
import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { Upload, X, Image, Video, MapPin, Calendar, FileText, Zap, AlertCircle } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useClaims, runAIAnalysis } from '../context/ClaimsContext';
import toast from 'react-hot-toast';

const ANALYSIS_STAGES = [
  { label: 'Extracting EXIF metadata...', duration: 600 },
  { label: 'Running Error Level Analysis (ELA)...', duration: 700 },
  { label: 'Scanning for clone artifacts...', duration: 700 },
  { label: 'Checking DCT coefficient distribution...', duration: 600 },
  { label: 'Analyzing noise profile consistency...', duration: 500 },
  { label: 'Generating fraud risk score...', duration: 400 },
];

export default function SubmitClaim() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [form, setForm] = useState({ description: '', date: '', location: '' });
  const [analyzing, setAnalyzing] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);
  const [progress, setProgress] = useState(0);

  const { addClaim } = useClaims();
  const navigate = useNavigate();

  const update = (field, val) => setForm(f => ({ ...f, [field]: val }));

  const onDrop = useCallback((accepted) => {
    const f = accepted[0];
    if (!f) return;
    setFile(f);
    const url = URL.createObjectURL(f);
    setPreview(url);
    toast.success(`File ready: ${f.name}`);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'video/*': [] },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024,
  });

  const removeFile = () => {
    setFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
  };

  const handleAnalyze = async () => {
    if (!file) { toast.error('Please upload a media file first'); return; }
    if (!form.description.trim()) { toast.error('Please add a claim description'); return; }
    if (!form.date) { toast.error('Please enter the incident date'); return; }

    setAnalyzing(true);
    setStageIdx(0);
    setProgress(0);

    // Simulate staged progress
    const totalStages = ANALYSIS_STAGES.length;
    for (let i = 0; i < totalStages; i++) {
      setStageIdx(i);
      setProgress(Math.round(((i + 1) / totalStages) * 90));
      await new Promise(r => setTimeout(r, ANALYSIS_STAGES[i].duration));
    }

    // Run AI analysis (hybrid engine)
    const aiResult = await runAIAnalysis(file);
    setProgress(100);

    // Map hybrid label → claim status
    // "Needs Review" and "Suspicious" both go to 'review' queue
    const labelToStatus = {
      'Fraudulent':  'flagged',
      'Needs Review': 'review',
      'Suspicious':  'review',
      'Genuine':     'approved',
    };
    const status = labelToStatus[aiResult.label] ?? 'review';

    const claim = addClaim({
      description: form.description,
      date: form.date,
      location: form.location || 'Not specified',
      status,
      fraudScore: aiResult.score,
      fraudLabel: aiResult.label,
      mediaType: file.type.startsWith('video') ? 'video' : 'image',
      mediaName: file.name,
      previewUrl: preview,
      aiDetails: aiResult,
    });

    toast.success('Analysis complete!');
    navigate(`/result/${claim.id}`);
  };

  return (
    <AppLayout title="Submit Claim">
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: 32 }}
        >
          <h1 className="section-title">Submit <span style={{ color: 'var(--color-primary)' }}>New Claim</span></h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 8 }}>
            Upload your claim media and provide details. Our AI will analyze it instantly for signs of manipulation.
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24, alignItems: 'start' }}>
          {/* Left column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Drop zone */}
            <motion.div
              className="glass-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ padding: 0, overflow: 'hidden' }}
            >
              <div style={{ padding: '18px 22px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <h2 style={{ fontSize: 15, fontWeight: 700 }}>📎 Upload Evidence Media</h2>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>Supports images (JPG, PNG, WEBP) and videos (MP4, MOV) up to 50MB</p>
              </div>

              <div style={{ padding: 22 }}>
                {!file ? (
                  <div
                    {...getRootProps()}
                    id="claim-dropzone"
                    style={{
                      border: `2px dashed ${isDragActive ? 'var(--color-primary)' : 'rgba(255,255,255,0.12)'}`,
                      borderRadius: 14,
                      padding: '48px 24px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      background: isDragActive ? 'rgba(0,212,255,0.05)' : 'rgba(255,255,255,0.02)',
                      transition: 'all 0.3s',
                    }}
                  >
                    <input {...getInputProps()} id="claim-file-input" />
                    <motion.div
                      animate={{ y: isDragActive ? -8 : 0 }}
                      style={{ marginBottom: 16 }}
                    >
                      <div style={{
                        width: 64, height: 64,
                        background: 'rgba(0,212,255,0.1)',
                        borderRadius: '50%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 16px',
                        border: '1px solid rgba(0,212,255,0.2)',
                      }}>
                        <Upload size={26} style={{ color: 'var(--color-primary)' }} />
                      </div>
                      <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
                        {isDragActive ? 'Drop file here' : 'Drag & drop your media file'}
                      </p>
                      <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>or <span style={{ color: 'var(--color-primary)' }}>browse files</span></p>
                    </motion.div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 16 }}>
                      {[{ icon: Image, label: 'Images' }, { icon: Video, label: 'Videos' }].map(({ icon: Icon, label }) => (
                        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
                          <Icon size={13} /> {label}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={{ position: 'relative' }}
                  >
                    {/* Preview */}
                    {file.type.startsWith('image') ? (
                      <img
                        src={preview}
                        alt="Preview"
                        style={{ width: '100%', maxHeight: 280, objectFit: 'contain', borderRadius: 10, background: '#0a0a1a' }}
                      />
                    ) : (
                      <video
                        src={preview}
                        controls
                        style={{ width: '100%', maxHeight: 280, borderRadius: 10, background: '#0a0a1a' }}
                      />
                    )}

                    {/* File info bar */}
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '10px 14px',
                      background: 'rgba(255,255,255,0.04)',
                      borderRadius: '0 0 10px 10px',
                      marginTop: 1,
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {file.type.startsWith('image') ? <Image size={14} style={{ color: 'var(--color-primary)' }} /> : <Video size={14} style={{ color: 'var(--color-primary)' }} />}
                        <span style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{file.name}</span>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                      </div>
                      <button id="claim-remove-file-btn" onClick={removeFile} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-fraud)', display: 'flex', alignItems: 'center' }}>
                        <X size={16} />
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>

            {/* Form fields */}
            <motion.div
              className="glass-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              style={{ padding: 22 }}
            >
              <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20 }}>📋 Claim Details</h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label className="form-label">
                    <FileText size={12} style={{ display: 'inline-block', marginRight: 6 }} />
                    Incident Description *
                  </label>
                  <textarea
                    id="claim-description-input"
                    className="form-input"
                    rows={4}
                    placeholder="Describe the incident in detail (e.g., vehicle collision on highway, water damage from storm...)"
                    value={form.description}
                    onChange={e => update('description', e.target.value)}
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label className="form-label">
                      <Calendar size={12} style={{ display: 'inline-block', marginRight: 6 }} />
                      Incident Date *
                    </label>
                    <input
                      id="claim-date-input"
                      className="form-input"
                      type="date"
                      value={form.date}
                      onChange={e => update('date', e.target.value)}
                      max={new Date().toISOString().split('T')[0]}
                      style={{ colorScheme: 'dark' }}
                    />
                  </div>
                  <div>
                    <label className="form-label">
                      <MapPin size={12} style={{ display: 'inline-block', marginRight: 6 }} />
                      Location
                    </label>
                    <input
                      id="claim-location-input"
                      className="form-input"
                      placeholder="City, State or Address"
                      value={form.location}
                      onChange={e => update('location', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right column — AI info panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <motion.div
              className="glass-card"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
              style={{ padding: 22 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, padding: '10px 14px', background: 'rgba(0,212,255,0.06)', borderRadius: 10, border: '1px solid rgba(0,212,255,0.15)' }}>
                <Zap size={18} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-primary)' }}>GuardLens AI v2.4.1</p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Multi-layer forensic analysis</p>
                </div>
              </div>

              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Analysis Includes:</h3>
              {[
                'Error Level Analysis (ELA)',
                'EXIF metadata extraction',
                'Clone stamp detection',
                'DCT coefficient analysis',
                'Noise profile consistency',
                'GPS data validation',
              ].map(item => (
                <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--color-primary)', flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{item}</span>
                </div>
              ))}
            </motion.div>

            <motion.div
              className="glass-card"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              style={{ padding: 16, border: '1px solid rgba(255,170,0,0.2)' }}
            >
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <AlertCircle size={16} style={{ color: 'var(--color-suspicious)', flexShrink: 0, marginTop: 1 }} />
                <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.7 }}>
                  Submitting false evidence is fraud and may result in claim denial, policy cancellation, and legal action.
                </p>
              </div>
            </motion.div>

            {/* Analyze button */}
            <motion.button
              id="claim-analyze-btn"
              className="btn-primary"
              style={{ padding: '18px', fontSize: 16, width: '100%', borderRadius: 14 }}
              onClick={handleAnalyze}
              disabled={analyzing}
              whileHover={{ scale: analyzing ? 1 : 1.02 }}
              whileTap={{ scale: analyzing ? 1 : 0.97 }}
              animate={analyzing ? {} : {
                boxShadow: ['0 4px 20px rgba(0,212,255,0.3)', '0 4px 40px rgba(0,212,255,0.6)', '0 4px 20px rgba(0,212,255,0.3)'],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {analyzing ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 18, height: 18, border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#000', borderRadius: '50%', animation: 'rotate 0.6s linear infinite' }} />
                  Analyzing...
                </span>
              ) : (
                <><Zap size={18} /> Analyze Claim with AI</>
              )}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Full-screen Analysis Overlay */}
      <AnimatePresence>
        {analyzing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', inset: 0, zIndex: 1000,
              background: 'rgba(3,7,18,0.95)',
              backdropFilter: 'blur(20px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexDirection: 'column',
            }}
          >
            {/* Animated rings */}
            <div style={{ position: 'relative', width: 160, height: 160, marginBottom: 48 }}>
              {[1, 0.7, 0.4].map((opacity, i) => (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    inset: `${i * 20}px`,
                    borderRadius: '50%',
                    border: `${2 - i * 0.5}px solid rgba(0,212,255,${opacity * 0.5})`,
                    animation: `rotate ${2 + i * 0.8}s linear infinite ${i % 2 ? 'reverse' : ''}`,
                  }}
                />
              ))}
              <div style={{
                position: 'absolute', inset: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Zap size={36} style={{ color: 'var(--color-primary)' }} />
              </div>
            </div>

            <motion.h2
              key={stageIdx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12 }}
            >
              {ANALYSIS_STAGES[stageIdx]?.label}
            </motion.h2>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 32 }}>
              GuardLens AI is analyzing your media...
            </p>

            {/* Progress bar */}
            <div style={{ width: 360, maxWidth: '90vw' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Analysis Progress</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-primary)' }}>{progress}%</span>
              </div>
              <div className="progress-bar" style={{ height: 8 }}>
                <motion.div
                  className="progress-fill"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5 }}
                  style={{ background: 'linear-gradient(90deg, #00d4ff, #00ff88)' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, gap: 8, flexWrap: 'wrap' }}>
                {ANALYSIS_STAGES.map((s, i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1, minWidth: 80,
                      height: 3,
                      borderRadius: 2,
                      background: i <= stageIdx ? 'var(--color-primary)' : 'rgba(255,255,255,0.1)',
                      transition: 'background 0.3s',
                    }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
