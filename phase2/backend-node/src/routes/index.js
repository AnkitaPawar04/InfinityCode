import express from 'express';
import authRoutes from './auth.js';
import problemRoutes from './problems.js';
import contestRoutes from './contests.js';
import submissionRoutes from './submissions.js';

const router = express.Router();

// API Routes
router.use('/auth', authRoutes);
router.use('/problems', problemRoutes);
router.use('/contests', contestRoutes);
router.use('/submissions', submissionRoutes);

// API info
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'InfinityCode API v1.0',
    endpoints: {
      auth: '/api/auth',
      problems: '/api/problems',
      contests: '/api/contests',
      submissions: '/api/submissions'
    }
  });
});

export default router;
