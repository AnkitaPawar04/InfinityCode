import express from 'express'
import { getRooms } from '../sockets/pairRooms.js'

const router = express.Router()

/**
 * GET /api/rooms/:code
 * Check if a room exists and has capacity
 */
router.get('/:code', (req, res) => {
  const code = req.params.code?.toUpperCase()
  const rooms = getRooms()
  const room = rooms.get(code)

  if (!room) {
    return res.status(404).json({ success: false, message: 'Room not found' })
  }

  res.json({
    success: true,
    data: {
      roomCode: room.roomCode,
      name: room.name,
      host: room.host,
      capacity: room.capacity,
      memberCount: room.members.length,
      language: room.language,
      isLocked: room.isLocked,
      isFull: room.members.length >= room.capacity,
    },
  })
})

/**
 * GET /api/rooms
 * List active rooms (public info only)
 */
router.get('/', (req, res) => {
  const rooms = getRooms()
  const list = []
  rooms.forEach(room => {
    list.push({
      roomCode: room.roomCode,
      name: room.name,
      host: room.host.username,
      memberCount: room.members.length,
      capacity: room.capacity,
      language: room.language,
      createdAt: room.createdAt,
    })
  })
  res.json({ success: true, data: list })
})

export default router
