/**
 * Claims Routes — Submit, retrieve, and update claims
 */
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const authMiddleware = require('../middleware/auth');
const { simulateAIAnalysis } = require('../utils/aiSimulation');
const router = express.Router();

// In-memory claims store
let claims = [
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
    adminNotes: 'Image shows signs of digital manipulation.',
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
];

// GET /api/claims — all (admin) or own (customer)
router.get('/', authMiddleware, (req, res) => {
  const { id, role } = req.user;
  const result = role === 'admin' ? claims : claims.filter(c => c.userId === id);
  res.json(result);
});

// GET /api/claims/:id
router.get('/:id', authMiddleware, (req, res) => {
  const claim = claims.find(c => c.id === req.params.id);
  if (!claim) return res.status(404).json({ error: 'Claim not found' });
  if (req.user.role !== 'admin' && claim.userId !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  res.json(claim);
});

// POST /api/claims — submit new claim
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { description, date, location, mediaName, mediaType } = req.body;
    if (!description || !date) return res.status(400).json({ error: 'Description and date are required' });

    // Run AI analysis (hybrid engine)
    const aiResult = simulateAIAnalysis();
    // dbStatus is determined by hybridClassify — not raw score
    const status = aiResult.dbStatus ?? 'review';

    const claim = {
      id: `CLM-${Date.now().toString().slice(-4)}`,
      userId: req.user.id,
      userName: req.user.name || 'User',
      description,
      date,
      location: location || 'Not specified',
      status,
      fraudScore: aiResult.score,
      fraudLabel: aiResult.label,
      flags: aiResult.flags,
      submittedAt: new Date().toISOString(),
      mediaType: mediaType || 'image',
      mediaName: mediaName || 'evidence.jpg',
      adminNotes: '',
      aiDetails: aiResult,
    };

    claims.unshift(claim);
    res.status(201).json(claim);
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit claim' });
  }
});

// PUT /api/claims/:id/review — admin approve/reject
router.put('/:id/review', authMiddleware, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  const idx = claims.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Claim not found' });

  const { status, adminNotes } = req.body;
  claims[idx] = { ...claims[idx], status, adminNotes, reviewedAt: new Date().toISOString(), reviewedBy: req.user.id };
  res.json(claims[idx]);
});

module.exports = router;
