/**
 * LandingPage — Hero, features, workflow, CTA
 */
import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Shield, Zap, Eye, CheckCircle, ArrowRight, BarChart3, Lock, Upload, ChevronRight } from 'lucide-react';
import { useRef } from 'react';

const FEATURES = [
  {
    icon: Eye,
    title: 'Detect Synthetic Media',
    desc: 'Advanced AI forensics detects manipulated images, deepfake videos, and spliced media with 94.7% accuracy.',
    color: 'var(--color-primary)',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Risk Scoring',
    desc: 'Instant 0–100 fraud risk scores powered by multi-layer analysis including ELA, metadata forensics, and clone detection.',
    color: 'var(--color-suspicious)',
  },
  {
    icon: Zap,
    title: 'Faster Claim Approvals',
    desc: 'Reduce claim processing time by 73%. AI-driven automation handles routine verification, freeing investigators for high-risk cases.',
    color: 'var(--color-safe)',
  },
  {
    icon: Lock,
    title: 'EXIF Metadata Analysis',
    desc: 'Deep extraction and validation of image metadata to detect timestamp manipulation, GPS spoofing, and software artifacts.',
    color: '#a78bfa',
  },
];

const WORKFLOW_STEPS = [
  { icon: Upload, label: 'Submit Claim', desc: 'Upload media evidence', color: 'var(--color-primary)' },
  { icon: Eye, label: 'AI Scanning', desc: 'Multi-layer forensic analysis', color: '#a78bfa' },
  { icon: BarChart3, label: 'Risk Scoring', desc: 'Generate fraud risk score', color: 'var(--color-suspicious)' },
  { icon: Shield, label: 'Admin Review', desc: 'Expert investigation', color: 'var(--color-safe)' },
  { icon: CheckCircle, label: 'Decision', desc: 'Approve or reject claim', color: 'var(--color-safe)' },
];

const STATS = [
  { value: '94.7%', label: 'Detection Accuracy' },
  { value: '2.4s', label: 'Avg Analysis Time' },
  { value: '$2.8B', label: 'Fraud Prevented' },
  { value: '50K+', label: 'Claims Analyzed' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.5], [0, -60]);

  return (
    <div className="page-container" style={{ background: 'var(--bg-primary)', overflowX: 'hidden' }}>
      {/* ===== NAV ===== */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 48px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(3,7,18,0.8)',
          backdropFilter: 'blur(20px)',
          position: 'sticky', top: 0, zIndex: 100,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40, height: 40,
            background: 'linear-gradient(135deg, #00d4ff, #0066aa)',
            borderRadius: 12,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 20px rgba(0,212,255,0.3)',
          }}>
            <Shield size={20} color="#000" strokeWidth={2.5} />
          </div>
          <div>
            <span style={{ fontWeight: 800, fontSize: 18, color: 'var(--text-primary)' }}>
              Guard<span style={{ color: 'var(--color-primary)' }}>Lens</span>
            </span>
            <span style={{ display: 'block', fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500 }}>
              AI Fraud Detection
            </span>
          </div>
        </div>
        <nav style={{ display: 'flex', gap: 8 }}>
          <button id="landing-login-nav-btn" className="btn-secondary" onClick={() => navigate('/auth')}>
            Sign In
          </button>
          <button id="landing-get-started-btn" className="btn-primary" onClick={() => navigate('/auth')}>
            Get Started <ArrowRight size={14} />
          </button>
        </nav>
      </motion.header>

      {/* ===== HERO ===== */}
      <section ref={heroRef} className="hero-gradient" style={{ padding: '100px 48px 80px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        {/* Animated grid background */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
          pointerEvents: 'none',
        }} />

        {/* Floating orbs */}
        {[
          { size: 300, top: '10%', left: '5%', color: 'rgba(0,212,255,0.07)' },
          { size: 200, top: '60%', right: '8%', color: 'rgba(99,102,241,0.06)' },
          { size: 150, bottom: '20%', left: '20%', color: 'rgba(0,255,136,0.05)' },
        ].map((orb, i) => (
          <div
            key={i}
            className="animate-float"
            style={{
              position: 'absolute',
              width: orb.size, height: orb.size,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${orb.color}, transparent 70%)`,
              top: orb.top, left: orb.left, right: orb.right, bottom: orb.bottom,
              animationDelay: `${i * 1.5}s`,
              pointerEvents: 'none',
            }}
          />
        ))}

        <motion.div
          style={{ opacity: heroOpacity, y: heroY, position: 'relative', zIndex: 1 }}
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 28 }}
          >
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'rgba(0,212,255,0.1)',
              border: '1px solid rgba(0,212,255,0.25)',
              borderRadius: 100,
              padding: '6px 16px',
              fontSize: 13, fontWeight: 600, color: 'var(--color-primary)',
            }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--color-primary)', display: 'inline-block', animation: 'pulse-glow 2s infinite' }} />
              Powered by GuardLens AI v2.4.1
            </div>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{ fontSize: 'clamp(36px, 5vw, 68px)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-2px', marginBottom: 24, maxWidth: 900, margin: '0 auto 24px' }}
          >
            AI Fraud Detection<br />
            <span className="neon-text">for Insurance Claims</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{ fontSize: 18, color: 'var(--text-secondary)', maxWidth: 620, margin: '0 auto 40px', lineHeight: 1.7 }}
          >
            Detect synthetic media, deepfakes, and manipulated evidence in insurance claims using
            state-of-the-art AI forensics. Stop fraud before it costs you millions.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <button id="landing-upload-claim-btn" className="btn-primary" style={{ fontSize: 16, padding: '14px 36px' }} onClick={() => navigate('/auth')}>
              <Upload size={18} />
              Upload Claim
            </button>
            <button id="landing-watch-demo-btn" className="btn-secondary" style={{ fontSize: 16, padding: '14px 32px' }} onClick={() => navigate('/auth')}>
              View Live Demo
            </button>
          </motion.div>
        </motion.div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          style={{
            display: 'flex', justifyContent: 'center', gap: 0,
            marginTop: 80, position: 'relative', zIndex: 1,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 20,
            maxWidth: 700, margin: '80px auto 0',
            overflow: 'hidden',
          }}
        >
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              style={{
                flex: 1, padding: '24px 20px', textAlign: 'center',
                borderRight: i < STATS.length - 1 ? '1px solid rgba(255,255,255,0.07)' : 'none',
              }}
            >
              <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--color-primary)', letterSpacing: -1 }}>{stat.value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, fontWeight: 500 }}>{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ===== FEATURES ===== */}
      <section style={{ padding: '100px 48px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: 64 }}
          >
            <div style={{
              display: 'inline-block',
              background: 'rgba(0,212,255,0.08)',
              border: '1px solid rgba(0,212,255,0.2)',
              borderRadius: 6,
              padding: '4px 12px',
              fontSize: 12, fontWeight: 600, color: 'var(--color-primary)',
              textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 16,
            }}>Core Capabilities</div>
            <h2 className="section-title" style={{ marginBottom: 16 }}>Enterprise-Grade Fraud Protection</h2>
            <p className="section-subtitle" style={{ maxWidth: 540, margin: '0 auto' }}>
              Built for insurance carriers, TPAs, and SIU investigators who need reliable, court-admissible fraud evidence.
            </p>
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
            {FEATURES.map((feat, i) => (
              <motion.div
                key={feat.title}
                className="glass-card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                style={{ padding: 28 }}
              >
                <div style={{
                  width: 48, height: 48,
                  background: `${feat.color}18`,
                  border: `1px solid ${feat.color}30`,
                  borderRadius: 14,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 20,
                }}>
                  <feat.icon size={22} color={feat.color} />
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 10 }}>{feat.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== WORKFLOW ===== */}
      <section style={{ padding: '80px 48px', background: 'rgba(0,212,255,0.02)', borderTop: '1px solid rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: 60 }}
          >
            <h2 className="section-title" style={{ marginBottom: 12 }}>How It Works</h2>
            <p className="section-subtitle">From claim submission to final decision in under 5 minutes</p>
          </motion.div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, flexWrap: 'wrap' }}>
            {WORKFLOW_STEPS.map((step, i) => (
              <div key={step.label} style={{ display: 'flex', alignItems: 'center' }}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                  style={{ textAlign: 'center', padding: '0 20px' }}
                >
                  <div style={{
                    width: 64, height: 64,
                    background: `${step.color}15`,
                    border: `2px solid ${step.color}40`,
                    borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 14px',
                    boxShadow: `0 0 20px ${step.color}20`,
                  }}>
                    <step.icon size={24} color={step.color} />
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{step.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', maxWidth: 100, lineHeight: 1.5 }}>{step.desc}</div>
                </motion.div>
                {i < WORKFLOW_STEPS.length - 1 && (
                  <ChevronRight size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section style={{ padding: '100px 48px', textAlign: 'center' }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 900, letterSpacing: -1, marginBottom: 20 }}>
            Ready to Stop Fraud<br />
            <span className="neon-text">Before It Happens?</span>
          </h2>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 40, maxWidth: 500, margin: '0 auto 40px' }}>
            Join 200+ insurance carriers using GuardLens AI to protect billions in claim payouts.
          </p>
          <button id="landing-cta-start-btn" className="btn-primary" style={{ fontSize: 16, padding: '16px 44px' }} onClick={() => navigate('/auth')}>
            Start Free Analysis <ArrowRight size={18} />
          </button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid rgba(255,255,255,0.06)',
        padding: '24px 48px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 16,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Shield size={16} style={{ color: 'var(--color-primary)' }} />
          <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600 }}>GuardLens AI</span>
        </div>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          © 2024 GuardLens AI · AI-Driven Insurance Fraud Detection · All rights reserved
        </span>
      </footer>
    </div>
  );
}
