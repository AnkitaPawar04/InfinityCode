import Submission from '../models/Submission.js';
import Problem from '../models/Problem.js';
import User from '../models/User.js';

// Submit solution
export const submitSolution = async (req, res) => {
  try {
    const { problemId, code, language, contestId } = req.body;
    const userId = req.user.id;

    // Verify problem exists
    const problem = await Problem.findByPk(problemId);
    if (!problem) {
      return res.status(404).json({ 
        success: false,
        message: 'Problem not found' 
      });
    }

    const totalTestCases = problem.testCases?.length || 0;

    // Create submission record immediately
    const submission = await Submission.create({
      userId,
      problemId,
      contestId: contestId || null,
      code,
      language,
      status: 'running',
      totalTestCases
    });

    // TODO: Replace with real code execution engine
    // Simulate judging (deterministic for demo: ~70% accepted)
    const isAccepted = Math.random() > 0.3;
    const runtime    = Math.floor(Math.random() * 900) + 50;   // 50–950 ms
    const memory     = Math.floor(Math.random() * 40000) + 8000; // 8–48 MB in KB
    const testCasesPassed = isAccepted
      ? totalTestCases
      : Math.floor(Math.random() * totalTestCases);
    const status = isAccepted ? 'accepted' : 'wrong_answer';
    const points = isAccepted ? (problem.points || 0) : 0;

    // Persist final result
    await submission.update({ status, runtime, memory, testCasesPassed, points });

    // Update problem-level counters
    if (isAccepted) await problem.increment('acceptedCount');
    await problem.increment('submissionCount');

    // ── Award 10 points + rating boost on accepted submission ──
    let updatedUser = null;
    if (isAccepted) {
      const user = await User.findByPk(userId);
      if (user) {
        await user.increment({ points: 10, rating: 10 });
        await user.reload();
        updatedUser = { points: user.points, rating: user.rating };
      }
    }

    res.status(201).json({
      success: true,
      message: 'Solution submitted successfully',
      data: {
        submission: {
          id: submission.id,
          status,
          runtime,
          memory,
          testCasesPassed,
          totalTestCases,
          points,
          language,
          createdAt: submission.createdAt
        },
        reward: isAccepted ? { pointsAwarded: 10, totalPoints: updatedUser?.points, newRating: updatedUser?.rating } : null
      }
    });
  } catch (error) {
    console.error('Submit solution error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to submit solution' 
    });
  }
};

// Get submission status
export const getSubmission = async (req, res) => {
  try {
    const { id } = req.params;

    const submission = await Submission.findOne({
      where: { id },
      include: [
        {
          model: Problem,
          as: 'problem',
          attributes: ['id', 'title', 'difficulty']
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'avatar']
        }
      ]
    });

    if (!submission) {
      return res.status(404).json({ 
        success: false,
        message: 'Submission not found' 
      });
    }

    // Only return code if it's the user's submission
    if (submission.userId !== req.user.id && req.user.role !== 'admin') {
      submission.code = undefined;
    }

    res.json({
      success: true,
      data: { submission }
    });
  } catch (error) {
    console.error('Get submission error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch submission' 
    });
  }
};

// Get user submissions
export const getUserSubmissions = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, problemId } = req.query;
    const offset = (page - 1) * limit;
    const where = { userId: req.user.id };

    if (status) {
      where.status = status;
    }

    if (problemId) {
      where.problemId = problemId;
    }

    const { count, rows } = await Submission.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
      include: [{
        model: Problem,
        as: 'problem',
        attributes: ['id', 'title', 'difficulty']
      }]
    });

    res.json({
      success: true,
      data: {
        submissions: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get user submissions error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch submissions' 
    });
  }
};

// Get current user's submissions for a specific problem
export const getProblemSubmissions = async (req, res) => {
  try {
    const { id: problemId } = req.params;
    const userId = req.user.id;

    const rows = await Submission.findAll({
      where: { userId, problemId },
      order: [['createdAt', 'DESC']],
      attributes: ['id', 'language', 'status', 'runtime', 'memory',
                   'testCasesPassed', 'totalTestCases', 'points', 'code', 'createdAt'],
    });

    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get problem submissions error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch submissions' });
  }
};

// Get all accepted solutions for a problem (public)
export const getProblemSolutions = async (req, res) => {
  try {
    const { id: problemId } = req.params;

    const rows = await Submission.findAll({
      where: { problemId, status: 'accepted' },
      order: [['createdAt', 'DESC']],
      limit: 50,
      attributes: ['id', 'language', 'runtime', 'memory', 'code', 'createdAt'],
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'username']
      }]
    });

    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get problem solutions error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch solutions' });
  }
};
