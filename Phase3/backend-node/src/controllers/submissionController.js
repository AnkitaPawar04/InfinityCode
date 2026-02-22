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

    // Create submission
    const submission = await Submission.create({
      userId,
      problemId,
      contestId: contestId || null,
      code,
      language,
      status: 'pending',
      totalTestCases: problem.testCases?.length || 0
    });

    // TODO: Add code execution logic here
    // For now, we'll simulate acceptance
    setTimeout(async () => {
      const isAccepted = Math.random() > 0.3; // 70% acceptance rate for demo
      
      await submission.update({
        status: isAccepted ? 'accepted' : 'wrong_answer',
        testCasesPassed: isAccepted ? problem.testCases?.length || 0 : Math.floor(Math.random() * (problem.testCases?.length || 0)),
        runtime: Math.floor(Math.random() * 1000) + 100,
        memory: Math.floor(Math.random() * 50000) + 10000,
        points: isAccepted ? problem.points : 0
      });

      // Update problem stats
      if (isAccepted) {
        await problem.increment('acceptedCount');
      }
      await problem.increment('submissionCount');
    }, 2000);

    res.status(201).json({
      success: true,
      message: 'Solution submitted successfully',
      data: { submission }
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
