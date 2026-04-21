/**
 * Stats Routes — Dashboard statistics
 */
const express = require('express');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Import claims data (in production, query from DB)
// For simplicity, using a shared mock here
const MOCK_STATS = {
  totalClaims: 47,
  fraudCases: 12,
  pendingReview: 8,
  avgRiskScore: 52,
  approvalRate: '74%',
  fraudRate: '25.5%',
  monthlyTrend: [
    { month: 'Oct', claims: 12, fraud: 3 },
    { month: 'Nov', claims: 19, fraud: 5 },
    { month: 'Dec', claims: 15, fraud: 4 },
    { month: 'Jan', claims: 22, fraud: 8 },
    { month: 'Feb', claims: 28, fraud: 6 },
    { month: 'Mar', claims: 31, fraud: 9 },
    { month: 'Apr', claims: 47, fraud: 12 },
  ],
  riskDistribution: [
    { name: 'Genuine', value: 22 },
    { name: 'Suspicious', value: 13 },
    { name: 'Fraudulent', value: 12 },
  ],
};

// GET /api/stats
router.get('/', authMiddleware, (req, res) => {
  res.json(MOCK_STATS);
});

module.exports = router;
