import express from 'express';
import {
  getContests,
  getContest,
  createContest,
  updateContest
} from '../controllers/contestController.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getContests);
router.get('/:id', getContest);

// Protected routes (Admin only)
router.post('/', authenticate, isAdmin, createContest);
router.put('/:id', authenticate, isAdmin, updateContest);

export default router;
