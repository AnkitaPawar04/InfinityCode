import express from 'express';
import { authenticate, isAdmin } from '../middleware/auth.js';
import {
  getStats,
  getUsers,
  toggleUserRole,
  toggleUserPremium,
  getContests,
  createContest,
  deleteContest,
  getRecentSubmissions,
  getProblems,
  createProblem,
  updateProblem,
  deleteProblem,
  toggleProblemActive,
} from '../controllers/adminController.js';
import {
  createAssessment,
  getAllAssessmentsAdmin,
  updateAssessment,
  deleteAssessment,
  getAssessmentResults
} from '../controllers/assessmentController.js';

const router = express.Router();

// All admin routes require authentication + admin role
router.use(authenticate, isAdmin);

// ── Stats ──────────────────────────────────────────
router.get('/stats',               getStats);
router.get('/submissions/recent',  getRecentSubmissions);

// ── Users ──────────────────────────────────────────
router.get('/users',                getUsers);
router.patch('/users/:id/role',     toggleUserRole);
router.patch('/users/:id/premium',  toggleUserPremium);

// ── Problems ───────────────────────────────────────
router.get('/problems',                getProblems);
router.post('/problems',               createProblem);
router.put('/problems/:id',            updateProblem);
router.delete('/problems/:id',         deleteProblem);
router.patch('/problems/:id/toggle',   toggleProblemActive);

// ── Contests ───────────────────────────────────────
router.get('/contests',         getContests);
router.post('/contests',        createContest);
router.delete('/contests/:id',  deleteContest);

// ── Assessments ────────────────────────────────────
router.get('/assessments',         getAllAssessmentsAdmin);
router.post('/assessments',        createAssessment);
router.put('/assessments/:id',     updateAssessment);
router.delete('/assessments/:id',  deleteAssessment);
router.get('/assessments/:id/results', getAssessmentResults);

export default router;

