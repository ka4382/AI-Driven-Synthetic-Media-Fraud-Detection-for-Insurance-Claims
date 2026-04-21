/**
 * AI Analysis Simulation Utilities — Backend (Express)
 * Hybrid decision engine: metadata signals can escalate a low-score claim.
 */

function generateFakeEXIF() {
  const cameras = ['Canon EOS R5', 'iPhone 15 Pro', 'Samsung Galaxy S24', 'Nikon Z9', 'Sony A7R V'];
  const software = ['Photoshop CC 2024', 'GIMP 2.10', 'Lightroom Classic', 'Snapseed', 'TouchRetouch'];

  const tamperedSignature = Math.random() > 0.4;
  const metadataConsistency = Math.random() > 0.5 ? 'Inconsistent' : 'Consistent';
  const timestampModified = tamperedSignature || metadataConsistency === 'Inconsistent';

  return {
    camera: cameras[Math.floor(Math.random() * cameras.length)],
    software: software[Math.floor(Math.random() * software.length)],
    originalTimestamp: '2024-03-15 09:32:18',
    modifiedTimestamp: timestampModified ? '2024-04-01 00:00:00 (MODIFIED)' : '— Not modified',
    gps: `${(Math.random() * 180 - 90).toFixed(4)}°N, ${(Math.random() * 360 - 180).toFixed(4)}°E`,
    resolution: ['4000x3000', '1920x1080'][Math.floor(Math.random() * 2)],
    fileSize: `${(Math.random() * 5 + 0.5).toFixed(2)} MB`,
    iso: [100, 200, 400, 800][Math.floor(Math.random() * 4)],
    tamperedSignature,
    metadataConsistency,
    timestampModified,
  };
}

/**
 * hybridClassify — mirrors the frontend ClaimsContext decision engine.
 * Metadata anomalies can escalate a low-score claim.
 */
function hybridClassify(score, exif) {
  const photoshopDetected = exif.software?.toLowerCase().includes('photoshop');
  const tampered = exif.tamperedSignature === true;
  const metadataInconsistent = exif.metadataConsistency === 'Inconsistent';
  const timestampModified = exif.timestampModified === true;

  // Build anomaly flags
  const flags = [];
  if (photoshopDetected)    flags.push('Photoshop Detected');
  if (tampered)             flags.push('Tamper Signature Found');
  if (metadataInconsistent) flags.push('Metadata Inconsistency');
  if (timestampModified)    flags.push('Timestamp Modified');

  // Decision tree
  let label;
  if (tampered || photoshopDetected || metadataInconsistent || timestampModified) {
    label = score > 70 ? 'Fraudulent' : 'Needs Review';
  } else if (score > 70) {
    label = 'Fraudulent';
  } else if (score >= 40) {
    label = 'Suspicious';
  } else {
    label = 'Genuine';
  }

  return { label, flags };
}

function simulateAIAnalysis() {
  const score = Math.floor(Math.random() * 100);
  const exif = generateFakeEXIF();

  const { label, flags } = hybridClassify(score, exif);

  // Map hybrid label → database status
  const labelToStatus = {
    'Fraudulent':   'flagged',
    'Needs Review': 'review',
    'Suspicious':   'review',
    'Genuine':      'approved',
  };

  return {
    score,
    label,
    flags,
    dbStatus: labelToStatus[label] ?? 'review',
    confidence: Math.floor(Math.random() * 15) + 85,
    processingTime: `${(Math.random() * 2 + 1).toFixed(2)}s`,
    modelVersion: 'GuardLens-v2.4.1',
    exif,
    detectedAnomalies: [
      score > 60 ? 'Inconsistent lighting gradient detected' : null,
      score > 50 ? 'DCT coefficient noise anomaly' : null,
      score > 70 ? 'Clone stamp artifacts detected' : null,
    ].filter(Boolean),
    decisionFactors: {
      riskScore: score,
      metadataStatus: exif.metadataConsistency,
      tamperDetected: exif.tamperedSignature,
      photoshopDetected: exif.software?.toLowerCase().includes('photoshop'),
      timestampModified: exif.timestampModified,
      escalatedByMetadata: flags.length > 0 && score < 70,
    },
  };
}

module.exports = { simulateAIAnalysis, generateFakeEXIF, hybridClassify };
