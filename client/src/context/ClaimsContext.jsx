/**
 * ClaimsContext — Manages claim state across the app
 * Uses localStorage as a persistent mock database
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const ClaimsContext = createContext(null);

// ─────────────────────────────────────────────
// HYBRID DECISION ENGINE
// Considers: fraud score + metadata signals
// ─────────────────────────────────────────────

/**
 * Determines fraud label using hybrid logic:
 * metadata anomalies can ESCALATE a low-score claim.
 */
export function hybridClassify(score, exif) {
  const photoshopDetected = exif.software?.toLowerCase().includes('photoshop');
  const tampered = exif.tamperedSignature === true;
  const metadataInconsistent = exif.metadataConsistency === 'Inconsistent';
  const timestampModified = exif.timestampModified === true;

  // Build anomaly flags
  const flags = [];
  if (photoshopDetected)      flags.push('Photoshop Detected');
  if (tampered)               flags.push('Tamper Signature Found');
  if (metadataInconsistent)   flags.push('Metadata Inconsistency');
  if (timestampModified)      flags.push('Timestamp Modified');

  // Decision tree — metadata signals can override a low score
  let label;
  if (tampered || photoshopDetected || metadataInconsistent || timestampModified) {
    // Metadata anomalies detected → escalate
    if (score > 70) {
      label = 'Fraudulent';   // high score + anomalies = definite fraud
    } else {
      label = 'Needs Review'; // low/mid score but anomaly signals → manual review
    }
  } else if (score > 70) {
    label = 'Fraudulent';
  } else if (score >= 40) {
    label = 'Suspicious';
  } else {
    label = 'Genuine';
  }

  return { label, flags };
}

// Generate realistic fake EXIF metadata
export function generateFakeEXIF() {
  const cameras = ['Canon EOS R5', 'iPhone 15 Pro', 'Samsung Galaxy S24', 'Nikon Z9', 'Sony A7R V'];
  // Photoshop is deliberately included to trigger tamper path ~30% of the time
  const software = ['Photoshop CC 2024', 'GIMP 2.10', 'Lightroom Classic', 'Snapseed', 'TouchRetouch'];
  const timestamps = [
    '2024-01-15 14:32:18', '2024-02-28 09:17:44', '2024-03-10 16:55:29',
    '2023-11-22 08:44:11', '2024-04-01 12:00:00',
  ];

  const tamperedSignature = Math.random() > 0.4;
  const metadataConsistency = Math.random() > 0.5 ? 'Inconsistent' : 'Consistent';
  // timestampModified is true whenever tamper is detected or metadata is inconsistent
  const timestampModified = tamperedSignature || metadataConsistency === 'Inconsistent';

  return {
    camera: cameras[Math.floor(Math.random() * cameras.length)],
    software: software[Math.floor(Math.random() * software.length)],
    originalTimestamp: timestamps[Math.floor(Math.random() * timestamps.length)],
    modifiedTimestamp: timestampModified ? '2024-04-01 00:00:00 (MODIFIED)' : '— Not modified',
    gps: `${(Math.random() * 180 - 90).toFixed(4)}°N, ${(Math.random() * 360 - 180).toFixed(4)}°E`,
    resolution: ['4000x3000', '1920x1080', '3840x2160'][Math.floor(Math.random() * 3)],
    fileSize: `${(Math.random() * 5 + 0.5).toFixed(2)} MB`,
    colorSpace: 'sRGB',
    flashUsed: Math.random() > 0.5,
    iso: [100, 200, 400, 800, 1600][Math.floor(Math.random() * 5)],
    focalLength: `${[24, 35, 50, 85, 200][Math.floor(Math.random() * 5)]}mm`,
    tamperedSignature,
    metadataConsistency,
    timestampModified,
  };
}

// Generate heatmap suspicious regions (as % coordinates of image)
export function generateHeatmapRegions(score, flags = []) {
  // Show regions even on low scores when anomaly flags are present
  const hasFlags = flags.length > 0;
  if (score < 30 && !hasFlags) return [];
  const count = score > 70 ? 3 : score > 50 ? 2 : hasFlags ? 2 : 1;
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.floor(Math.random() * 60) + 5,
    y: Math.floor(Math.random() * 60) + 5,
    width: Math.floor(Math.random() * 20) + 10,
    height: Math.floor(Math.random() * 20) + 10,
    confidence: Math.floor(Math.random() * 30) + 70,
    label: ['Clone Detection', 'Splice Artifact', 'Noise Inconsistency', 'Edge Manipulation'][i % 4],
  }));
}

/**
 * runAIAnalysis — Hybrid AI simulation
 * Applies metadata-aware classification, not just score thresholds.
 */
export function runAIAnalysis(file) {
  return new Promise(resolve => {
    const score = Math.floor(Math.random() * 100);
    const exif = generateFakeEXIF();

    // ── HYBRID CLASSIFICATION ──────────────────
    const { label, flags } = hybridClassify(score, exif);
    // ───────────────────────────────────────────

    const heatmapRegions = generateHeatmapRegions(score, flags);

    // Build score-based anomalies (image forensics findings)
    const detectedAnomalies = [
      score > 60 ? 'Inconsistent lighting gradient detected' : null,
      score > 50 ? 'DCT coefficient noise anomaly' : null,
      score > 70 ? 'Clone stamp artifacts detected' : null,
      score > 45 ? 'Noise profile inconsistency across regions' : null,
    ].filter(Boolean);

    // Auto-generate a human-readable explanation
    const explanation = generateExplanation(score, label, flags, exif);

    const aiDetails = {
      score,
      label,
      flags,            // ← NEW: metadata anomaly flags
      exif,
      heatmapRegions,
      detectedAnomalies,
      explanation,      // ← NEW: plain-text reasoning
      modelVersion: 'GuardLens-v2.4.1',
      processingTime: `${(Math.random() * 2 + 1).toFixed(2)}s`,
      confidence: Math.floor(Math.random() * 15) + 85,
      analysisType: 'DCT Analysis, ELA Detection, Clone Detection, Metadata Forensics',
      // Decision factors for the UI panel
      decisionFactors: {
        riskScore: score,
        metadataStatus: exif.metadataConsistency,
        tamperDetected: exif.tamperedSignature,
        photoshopDetected: exif.software?.toLowerCase().includes('photoshop'),
        timestampModified: exif.timestampModified,
        escalatedByMetadata: flags.length > 0 && score < 70,
      },
    };

    setTimeout(() => resolve(aiDetails), 2000 + Math.random() * 1500);
  });
}

/**
 * generateExplanation — Creates plain-English reasoning for the AI decision
 */
function generateExplanation(score, label, flags, exif) {
  const photoshop = exif.software?.toLowerCase().includes('photoshop');
  const tampered = exif.tamperedSignature;
  const inconsistent = exif.metadataConsistency === 'Inconsistent';
  const escalated = flags.length > 0 && score < 70;

  if (label === 'Genuine' && flags.length === 0) {
    return `This claim has a low AI fraud score of ${score}% with no metadata anomalies detected. The image appears consistent with its reported origin. It is classified as Genuine.`;
  }
  if (label === 'Fraudulent') {
    return `This claim has a high AI fraud score of ${score}%, indicating strong visual manipulation signals. ${flags.length > 0 ? `Metadata analysis also detected: ${flags.join(', ')}.` : ''} The claim is classified as Fraudulent and has been automatically flagged for investigation.`;
  }
  if (label === 'Needs Review') {
    const reasons = [];
    if (photoshop) reasons.push('Photoshop software usage in EXIF data');
    if (tampered)  reasons.push('tamper signature present in file headers');
    if (inconsistent) reasons.push('inconsistent metadata fields');
    if (exif.timestampModified) reasons.push('modified timestamp detected');
    return `This claim has a ${score < 40 ? 'low' : 'moderate'} AI fraud score of ${score}%, but contains critical metadata anomalies — specifically: ${reasons.join(', ')}. Because low scores can occur when image content is unmanipulated but metadata has been deliberately altered, the system has escalated this claim to manual review. Investigators should verify the evidence chain.`;
  }
  // Suspicious
  return `This claim has a moderate AI fraud score of ${score}%. ${flags.length > 0 ? `Metadata signals detected: ${flags.join(', ')}.` : ''} It requires further review before a decision can be made.`;
}

// SAMPLE seed claims
const SEED_CLAIMS = [
  {
    id: 'CLM-001',
    userId: '1',
    userName: 'Alice Johnson',
    description: 'Vehicle collision damage on highway 45. Front bumper and hood severely dented.',
    date: '2024-03-15',
    location: 'Highway 45, Springfield',
    status: 'flagged',
    fraudScore: 82,
    fraudLabel: 'Fraudulent',
    submittedAt: '2024-03-15T10:30:00Z',
    mediaType: 'image',
    mediaName: 'car_damage.jpg',
    adminNotes: 'Image shows signs of digital manipulation in the damage area.',
  },
  {
    id: 'CLM-002',
    userId: '1',
    userName: 'Alice Johnson',
    description: 'Water damage to living room due to roof leak during storm.',
    date: '2024-02-28',
    location: '123 Oak Street, Portland',
    status: 'approved',
    fraudScore: 18,
    fraudLabel: 'Genuine',
    submittedAt: '2024-02-28T14:22:00Z',
    mediaType: 'image',
    mediaName: 'water_damage.jpg',
    adminNotes: '',
  },
  {
    id: 'CLM-003',
    userId: '3',
    userName: 'Bob Smith',
    description: 'Medical equipment stolen from practice. Insurance claim for replacement.',
    date: '2024-04-01',
    location: '456 Medical Plaza, Chicago',
    status: 'review',
    fraudScore: 58,
    fraudLabel: 'Suspicious',
    submittedAt: '2024-04-01T09:15:00Z',
    mediaType: 'image',
    mediaName: 'stolen_equipment.jpg',
    adminNotes: '',
  },
  {
    id: 'CLM-004',
    userId: '3',
    userName: 'Bob Smith',
    description: 'Fire damage to warehouse storage area. Smoke and fire damage throughout.',
    date: '2024-01-10',
    location: '789 Industrial Ave, Detroit',
    status: 'flagged',
    fraudScore: 91,
    fraudLabel: 'Fraudulent',
    submittedAt: '2024-01-10T18:45:00Z',
    mediaType: 'image',
    mediaName: 'fire_damage.jpg',
    adminNotes: 'Multiple inconsistencies found in EXIF metadata and image content.',
  },
];

function loadClaims() {
  try {
    const stored = localStorage.getItem('gl_claims');
    if (stored) return JSON.parse(stored);
  } catch {}
  localStorage.setItem('gl_claims', JSON.stringify(SEED_CLAIMS));
  return SEED_CLAIMS;
}

function saveClaims(claims) {
  localStorage.setItem('gl_claims', JSON.stringify(claims));
}

export function ClaimsProvider({ children }) {
  const [claims, setClaims] = useState([]);
  const [loadingClaims, setLoadingClaims] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    // Try to fetch from backend, fall back to localStorage
    const fetchClaims = async () => {
      try {
        const token = localStorage.getItem('gl_token');
        const res = await axios.get('/api/claims', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setClaims(res.data);
      } catch {
        setClaims(loadClaims());
      }
      setLoadingClaims(false);
    };
    if (user) fetchClaims();
    else setLoadingClaims(false);
  }, [user]);

  // Add a new claim
  const addClaim = useCallback((claimData) => {
    const newClaim = {
      id: `CLM-${String(Date.now()).slice(-4)}`,
      userId: user?.id,
      userName: user?.name,
      ...claimData,
      submittedAt: new Date().toISOString(),
    };
    const updated = [newClaim, ...claims];
    setClaims(updated);
    saveClaims(updated);
    return newClaim;
  }, [claims, user]);

  // Update claim status (admin action)
  const updateClaim = useCallback((claimId, updates) => {
    const updated = claims.map(c => c.id === claimId ? { ...c, ...updates } : c);
    setClaims(updated);
    saveClaims(updated);
  }, [claims]);

  // Get claims for current user
  const getUserClaims = useCallback(() => {
    if (!user) return [];
    return claims.filter(c => c.userId === user.id);
  }, [claims, user]);

  // Get stats
  const getStats = useCallback(() => {
    const userClaims = getUserClaims();
    const all = claims;
    return {
      total: userClaims.length,
      approved: userClaims.filter(c => c.status === 'approved').length,
      review: userClaims.filter(c => c.status === 'review').length,
      flagged: userClaims.filter(c => c.status === 'flagged').length,
      // Admin stats
      totalAll: all.length,
      fraudCases: all.filter(c => c.fraudLabel === 'Fraudulent').length,
      pendingReview: all.filter(c => c.status === 'review').length,
      avgRisk: all.length ? Math.round(all.reduce((s, c) => s + (c.fraudScore || 0), 0) / all.length) : 0,
    };
  }, [claims, getUserClaims]);

  return (
    <ClaimsContext.Provider value={{ claims, loadingClaims, addClaim, updateClaim, getUserClaims, getStats }}>
      {children}
    </ClaimsContext.Provider>
  );
}

export const useClaims = () => {
  const ctx = useContext(ClaimsContext);
  if (!ctx) throw new Error('useClaims must be used within ClaimsProvider');
  return ctx;
};
