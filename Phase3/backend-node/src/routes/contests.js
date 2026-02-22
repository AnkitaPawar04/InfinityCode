import express from 'express';
import {
  getContests,
  getContest,
  createContest,
  updateContest
} from '../controllers/contestController.js';
import {
  joinContest,
  recordViolation,
  getMyParticipation,
  getParticipants
} from '../controllers/contestRoomController.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// ── Public ──────────────────────────────────────────────
router.get('/', getContests);
router.get('/:id', getContest);

// ── Protected (any logged-in user) ──────────────────────
router.post('/:contestId/join',           authenticate, joinContest);
router.post('/:contestId/violation',      authenticate, recordViolation);
router.get('/:contestId/participant/me',  authenticate, getMyParticipation);

// ── Admin only ────────────────────────────────────────
router.post('/',                          authenticate, isAdmin, createContest);
router.put('/:id',                        authenticate, isAdmin, updateContest);
router.get('/:contestId/participants',    authenticate, isAdmin, getParticipants);

export default router;
