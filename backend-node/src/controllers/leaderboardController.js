import { User, Submission } from '../models/index.js'
import { sequelize } from '../config/database.js'
import { Op, fn, col, literal } from 'sequelize'

/**
 * GET /api/leaderboard
 * Returns all users sorted by rating DESC with solved count.
 * No auth required – public endpoint.
 */
export const getLeaderboard = async (req, res) => {
  try {
    const { search = '', limit = 100, offset = 0 } = req.query

    const where = search
      ? { username: { [Op.iLike]: `%${search}%` } }
      : {}

    // Fetch users sorted by rating, include accepted submission count
    const users = await User.findAll({
      where,
      attributes: [
        'id',
        'username',
        'firstName',
        'lastName',
        'avatar',
        'rating',
        'points',
        'createdAt',
        // Count accepted submissions as "solved"
        [
          literal(`(
            SELECT COUNT(*)
            FROM "Submissions" AS s
            WHERE s."userId" = "User"."id"
            AND s."status" = 'accepted'
          )`),
          'solvedCount'
        ],
        // Count distinct contests participated in
        [
          literal(`(
            SELECT COUNT(DISTINCT s."contestId")
            FROM "Submissions" AS s
            WHERE s."userId" = "User"."id"
            AND s."contestId" IS NOT NULL
          )`),
          'contestsAttended'
        ]
      ],
      order: [['rating', 'DESC'], ['createdAt', 'ASC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
      raw: true
    })

    // Assign rank based on sorted order
    const ranked = users.map((u, i) => ({
      rank:             parseInt(offset) + i + 1,
      id:               u.id,
      username:         u.username,
      displayName:      u.firstName
                          ? `${u.firstName}${u.lastName ? ' ' + u.lastName : ''}`
                          : u.username,
      avatar:           u.avatar || null,
      rating:           u.rating || 1200,
      points:           u.points || 0,
      solvedCount:      parseInt(u.solvedCount) || 0,
      contestsAttended: parseInt(u.contestsAttended) || 0,
    }))

    return res.json({ success: true, data: ranked, total: ranked.length })
  } catch (err) {
    console.error('[Leaderboard]', err)
    return res.status(500).json({ success: false, message: 'Failed to fetch leaderboard' })
  }
}
