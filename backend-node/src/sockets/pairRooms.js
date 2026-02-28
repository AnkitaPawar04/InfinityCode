// ──────────────────────────────────────────────
// Pair Programming Socket Handler
// Handles real-time room collaboration via Socket.IO
// ──────────────────────────────────────────────

/** In-memory room store: roomCode → room object */
const rooms = new Map()

/** Expose rooms for REST route usage */
export function getRooms() {
  return rooms
}

/** Generate a unique room code like IC-A3BX */
function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'IC-'
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

function sanitizeRoom(room) {
  return {
    roomCode: room.roomCode,
    name: room.name,
    host: room.host,
    capacity: room.capacity,
    memberCount: room.members.length,
    language: room.language,
    isLocked: room.isLocked,
  }
}

function getPublicMembers(room) {
  return room.members.map(m => ({ id: m.id, username: m.username }))
}

function broadcastSystem(io, roomCode, room, text) {
  const msg = { type: 'system', message: text, timestamp: Date.now() }
  room.chat.push(msg)
  if (room.chat.length > 200) room.chat.shift()
  io.to(roomCode).emit('pair:message', msg)
}

function findMember(room, socketId) {
  return room.members.find(m => m.socketId === socketId)
}

export function initPairRooms(io) {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`)

    // ─────────────────────────────────────────
    // CREATE ROOM
    // ─────────────────────────────────────────
    socket.on('pair:create', ({ name, capacity, language, user }) => {
      if (!user?.id || !user?.username) {
        socket.emit('pair:error', { message: 'You must be logged in.' })
        return
      }

      // Generate unique code
      let roomCode
      let attempts = 0
      do {
        roomCode = generateRoomCode()
        attempts++
      } while (rooms.has(roomCode) && attempts < 100)

      const room = {
        roomCode,
        name: (name?.trim() || `${user.username}'s Room`).substring(0, 60),
        host: { id: user.id, username: user.username },
        members: [{ id: user.id, username: user.username, socketId: socket.id }],
        capacity: Math.min(Math.max(parseInt(capacity) || 2, 2), 5),
        code: '// Welcome to your pair programming room!\n// Start coding together...\n\nfunction solution() {\n  // Your code here\n}\n',
        language: language || 'javascript',
        chat: [],
        isLocked: false,
        createdAt: Date.now(),
      }

      rooms.set(roomCode, room)
      socket.join(roomCode)

      socket.emit('pair:created', {
        roomCode,
        room: sanitizeRoom(room),
        code: room.code,
        language: room.language,
        chat: [],
        members: getPublicMembers(room),
      })

      console.log(`🏠 Room created: ${roomCode} by ${user.username} (cap: ${room.capacity})`)
    })

    // ─────────────────────────────────────────
    // JOIN ROOM
    // ─────────────────────────────────────────
    socket.on('pair:join', ({ roomCode, user }) => {
      if (!user?.id || !user?.username) {
        socket.emit('pair:error', { message: 'You must be logged in.' })
        return
      }

      const room = rooms.get(roomCode?.toUpperCase())
      if (!room) {
        socket.emit('pair:error', { message: 'Room not found. Check the code and try again.' })
        return
      }
      if (room.isLocked) {
        // Allow host to rejoin locked room
        if (user.id !== room.host.id) {
          socket.emit('pair:error', { message: 'Room is locked by the host.' })
          return
        }
      }

      // Reconnect existing member (browser refresh etc.)
      const existing = room.members.find(m => m.id === user.id)
      if (existing) {
        existing.socketId = socket.id
      } else {
        if (room.members.length >= room.capacity) {
          socket.emit('pair:error', { message: `Room is full (${room.capacity} members max).` })
          return
        }
        room.members.push({ id: user.id, username: user.username, socketId: socket.id })
      }

      socket.join(roomCode)

      // Send full room state to joiner
      socket.emit('pair:joined', {
        room: sanitizeRoom(room),
        code: room.code,
        language: room.language,
        chat: room.chat.slice(-50),
        members: getPublicMembers(room),
      })

      // Notify others about new member
      socket.to(roomCode).emit('pair:memberJoined', {
        member: { id: user.id, username: user.username },
        members: getPublicMembers(room),
      })

      if (!existing) {
        broadcastSystem(io, roomCode, room, `${user.username} joined the room`)
      }

      console.log(`👤 ${user.username} joined room ${roomCode}`)
    })

    // ─────────────────────────────────────────
    // CODE CHANGE (debounced on client)
    // ─────────────────────────────────────────
    socket.on('pair:code', ({ roomCode, code }) => {
      const room = rooms.get(roomCode)
      if (!room) return
      const member = findMember(room, socket.id)
      if (!member) return
      if (room.isLocked && member.id !== room.host.id) return // locked — only host edits

      room.code = code
      // Broadcast to others (not sender) to avoid echo
      socket.to(roomCode).emit('pair:updateCode', { code })
    })

    // ─────────────────────────────────────────
    // LANGUAGE CHANGE
    // ─────────────────────────────────────────
    socket.on('pair:language', ({ roomCode, language }) => {
      const room = rooms.get(roomCode)
      if (!room) return
      room.language = language
      io.to(roomCode).emit('pair:updateLanguage', { language })
    })

    // ─────────────────────────────────────────
    // CHAT MESSAGE
    // ─────────────────────────────────────────
    socket.on('pair:chat', ({ roomCode, message, user }) => {
      const room = rooms.get(roomCode)
      if (!room || !message?.trim()) return

      const chatMsg = {
        type: 'user',
        user: user?.username || 'Anonymous',
        message: message.trim().substring(0, 500),
        timestamp: Date.now(),
      }
      room.chat.push(chatMsg)
      if (room.chat.length > 200) room.chat.shift()
      io.to(roomCode).emit('pair:message', chatMsg)
    })

    // ─────────────────────────────────────────
    // RUN RESULT BROADCAST (client runs via REST, then broadcasts result)
    // ─────────────────────────────────────────
    socket.on('pair:runResult', ({ roomCode, output, error, language, by }) => {
      const room = rooms.get(roomCode)
      if (!room) return
      io.to(roomCode).emit('pair:runBroadcast', { output, error, language, by, timestamp: Date.now() })
    })

    // ─────────────────────────────────────────
    // LOCK TOGGLE (host only)
    // ─────────────────────────────────────────
    socket.on('pair:lock', ({ roomCode }) => {
      const room = rooms.get(roomCode)
      if (!room) return
      const member = findMember(room, socket.id)
      if (!member || member.id !== room.host.id) return

      room.isLocked = !room.isLocked
      io.to(roomCode).emit('pair:lockChanged', { isLocked: room.isLocked })
      broadcastSystem(io, roomCode, room, room.isLocked ? 'Host locked editing' : 'Host unlocked editing')
    })

    // ─────────────────────────────────────────
    // KICK MEMBER (host only)
    // ─────────────────────────────────────────
    socket.on('pair:kick', ({ roomCode, memberId }) => {
      const room = rooms.get(roomCode)
      if (!room) return
      const kicker = findMember(room, socket.id)
      if (!kicker || kicker.id !== room.host.id) return

      const kicked = room.members.find(m => m.id === memberId)
      if (!kicked || kicked.id === room.host.id) return

      room.members = room.members.filter(m => m.id !== memberId)

      // Notify kicked member
      io.to(kicked.socketId).emit('pair:kicked', { message: 'You were removed from the room by the host.' })

      // Notify room
      io.to(roomCode).emit('pair:memberLeft', {
        memberId: kicked.id,
        username: kicked.username,
        members: getPublicMembers(room),
      })
      broadcastSystem(io, roomCode, room, `${kicked.username} was removed by the host`)
    })

    // ─────────────────────────────────────────
    // DISCONNECT
    // ─────────────────────────────────────────
    socket.on('disconnecting', () => {
      socket.rooms.forEach(roomCode => {
        if (roomCode === socket.id) return
        const room = rooms.get(roomCode)
        if (!room) return

        const memberIdx = room.members.findIndex(m => m.socketId === socket.id)
        if (memberIdx < 0) return

        const member = room.members[memberIdx]
        room.members.splice(memberIdx, 1)

        io.to(roomCode).emit('pair:memberLeft', {
          memberId: member.id,
          username: member.username,
          members: getPublicMembers(room),
        })

        broadcastSystem(io, roomCode, room, `${member.username} left the room`)

        if (room.members.length === 0) {
          // Clean up empty rooms after 5 min
          setTimeout(() => {
            if (rooms.has(roomCode) && rooms.get(roomCode).members.length === 0) {
              rooms.delete(roomCode)
              console.log(`🗑️ Room ${roomCode} cleaned up`)
            }
          }, 5 * 60 * 1000)
        } else if (member.id === room.host.id) {
          // Transfer host to first remaining member
          room.host = { id: room.members[0].id, username: room.members[0].username }
          io.to(roomCode).emit('pair:hostChanged', { host: room.host })
          broadcastSystem(io, roomCode, room, `${room.host.username} is now the host`)
        }
      })
    })

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`)
    })
  })
}
