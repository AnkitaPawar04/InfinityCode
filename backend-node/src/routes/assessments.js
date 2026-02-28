import express from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getPublicAssessments,
  getAssessmentForUser,
  submitAssessment,
  getMyResult,
  getMyAnalytics,
} from '../controllers/assessmentController.js';

const router = express.Router();

// All routes require login
router.use(authenticate);

// Analytics (must be before /:id to avoid param conflict)
router.get('/analytics/me', getMyAnalytics);

router.get('/',             getPublicAssessments);
router.get('/:id',          getAssessmentForUser);
router.get('/:id/result',   getMyResult);
router.post('/:id/submit',  submitAssessment);

export default router;

