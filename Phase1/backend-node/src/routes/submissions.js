import express from 'express';
import {
  submitSolution,
  getSubmission,
  getUserSubmissions
} from '../controllers/submissionController.js';
import { authenticate } from '../middleware/auth.js';
import { submissionValidation, validate } from '../middleware/validation.js';

const router = express.Router();

// All routes are protected
router.post('/', authenticate, submissionValidation, validate, submitSolution);
router.get('/my-submissions', authenticate, getUserSubmissions);
router.get('/:id', authenticate, getSubmission);

export default router;
