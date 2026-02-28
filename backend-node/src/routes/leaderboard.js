import express from 'express'
import { getLeaderboard } from '../controllers/leaderboardController.js'

const router = express.Router()

// GET /api/leaderboard?search=&limit=&offset=
router.get('/', getLeaderboard)

export default router
