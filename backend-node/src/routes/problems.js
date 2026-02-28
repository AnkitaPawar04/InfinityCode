import express from 'express';
import {
  getProblems,
  getProblem,
  createProblem,
  updateProblem,
  deleteProblem
} from '../controllers/problemController.js';
import {
  getProblemSubmissions,
  getProblemSolutions
} from '../controllers/submissionController.js';
import { authenticate, isAdmin } from '../middleware/auth.js';
import { problemValidation, validate } from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.get('/', getProblems);
router.get('/:id', getProblem);
router.get('/:id/solutions', getProblemSolutions);   // all accepted solutions (public)

// Protected routes
router.get('/:id/submissions', authenticate, getProblemSubmissions); // user's own submissions

// Protected routes (Admin only)
router.post('/', authenticate, isAdmin, problemValidation, validate, createProblem);
router.put('/:id', authenticate, isAdmin, updateProblem);
router.delete('/:id', authenticate, isAdmin, deleteProblem);

export default router;
