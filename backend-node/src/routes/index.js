import express from 'express';
import authRoutes from './auth.js';
import problemRoutes from './problems.js';
import contestRoutes from './contests.js';
import submissionRoutes from './submissions.js';
import runRoutes from './run.js';
import leaderboardRoutes from './leaderboard.js';
import roomRoutes from './rooms.js';
import adminRoutes from './admin.js';
import assessmentRoutes from './assessments.js';

const router = express.Router();

// API Routes
router.use('/auth', authRoutes);
router.use('/problems', problemRoutes);
router.use('/contests', contestRoutes);
router.use('/submissions', submissionRoutes);
router.use('/run', runRoutes);
router.use('/leaderboard', leaderboardRoutes);
router.use('/rooms', roomRoutes);
router.use('/admin', adminRoutes);
router.use('/assessments', assessmentRoutes);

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
