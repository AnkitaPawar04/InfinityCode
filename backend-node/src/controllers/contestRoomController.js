import ContestViolation from '../models/ContestViolation.js';
import ContestParticipant from '../models/ContestParticipant.js';
import Contest from '../models/Contest.js';
import Submission from '../models/Submission.js';

/* ─────────────────────────────────────────────
   POST /api/contests/:contestId/join
   Register a user as participant when they enter
   the contest room.
───────────────────────────────────────────── */
export const joinContest = async (req, res) => {
  try {
    const { contestId } = req.params;
    const userId = req.user.id;

    const contest = await Contest.findByPk(contestId);
    if (!contest) {
      return res.status(404).json({ success: false, message: 'Contest not found' });
    }
    if (!['upcoming', 'ongoing'].includes(contest.status)) {
      return res.status(400).json({ success: false, message: 'Contest is not active' });
    }

    // Upsert so re-joining doesn't duplicate rows
    const [participant, created] = await ContestParticipant.findOrCreate({
      where: { userId, contestId },
      defaults: {
        joinedAt: new Date(),
        sessionStatus: 'active',
        totalViolations: 0,
        score: 0
      }
    });

    // If they were previously auto_submitted, block re-entry
    if (!created && participant.sessionStatus === 'disqualified') {
      return res.status(403).json({ success: false, message: 'You have been disqualified from this contest' });
    }

    // Reset to active on re-join (e.g. page refresh before disqualification)
    if (!created && participant.sessionStatus !== 'auto_submitted') {
      await participant.update({ sessionStatus: 'active' });
    }

    res.json({ success: true, data: participant });
  } catch (error) {
    console.error('Join contest error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/* ─────────────────────────────────────────────
   POST /api/contests/:contestId/violation
   Log a Locked Mode violation event.
   Auto-submits and disqualifies on 3rd violation.
───────────────────────────────────────────── */
export const recordViolation = async (req, res) => {
  try {
    const { contestId } = req.params;
    const userId = req.user.id;
    const { violationType = 'tab_switch', timestamp } = req.body;

    // Find or init participant record
    let participant = await ContestParticipant.findOne({ where: { userId, contestId } });
    if (!participant) {
      return res.status(404).json({ success: false, message: 'Not registered in this contest' });
    }

    if (['auto_submitted', 'disqualified'].includes(participant.sessionStatus)) {
      return res.status(400).json({ success: false, message: 'Session already ended' });
    }

    const newCount = participant.totalViolations + 1;

    // Decide action based on violation count
    let action = 'warning';
    let sessionStatus = 'active';

    if (newCount === 2) {
      action = 'final_warning';
    } else if (newCount >= 3) {
      action = 'auto_submit';
      sessionStatus = 'auto_submitted';
    }

    // Record violation event
    const violation = await ContestViolation.create({
      userId,
      contestId,
      violationType,
      count: newCount,
      action,
      occurredAt: timestamp ? new Date(timestamp) : new Date()
    });

    // Update participant
    await participant.update({
      totalViolations: newCount,
      sessionStatus,
      exitedAt: sessionStatus === 'auto_submitted' ? new Date() : null
    });

    res.json({
      success: true,
      data: {
        violation,
        totalViolations: newCount,
        action,
        sessionStatus
      }
    });
  } catch (error) {
    console.error('Record violation error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/* ─────────────────────────────────────────────
   GET /api/contests/:contestId/participant/me
   Get my participant status for a contest.
───────────────────────────────────────────── */
export const getMyParticipation = async (req, res) => {
  try {
    const { contestId } = req.params;
    const userId = req.user.id;

    const participant = await ContestParticipant.findOne({
      where: { userId, contestId }
    });

    if (!participant) {
      return res.json({ success: true, data: null });
    }

    const violationCount = await ContestViolation.count({ where: { userId, contestId } });

    res.json({ success: true, data: { ...participant.toJSON(), violationCount } });
  } catch (error) {
    console.error('Get participation error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/* ─────────────────────────────────────────────
   GET /api/contests/:contestId/participants
   Admin: list all participants (with violations).
───────────────────────────────────────────── */
export const getParticipants = async (req, res) => {
  try {
    const { contestId } = req.params;

    const participants = await ContestParticipant.findAll({
      where: { contestId },
      order: [['score', 'DESC'], ['totalViolations', 'ASC']]
    });

    res.json({ success: true, data: participants });
  } catch (error) {
    console.error('Get participants error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
