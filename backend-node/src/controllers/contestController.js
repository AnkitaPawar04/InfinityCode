import Contest from '../models/Contest.js';
import ContestProblem from '../models/ContestProblem.js';
import Problem from '../models/Problem.js';
import { Op } from 'sequelize';

// Get all contests
export const getContests = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const offset = (page - 1) * limit;
    const where = { isActive: true };

    if (status) {
      where.status = status;
    }

    const { count, rows } = await Contest.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['startTime', 'DESC']],
      include: [{
        model: Problem,
        as: 'problems',
        through: { attributes: ['order', 'points'] },
        attributes: ['id', 'title', 'difficulty']
      }]
    });

    res.json({
      success: true,
      data: {
        contests: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get contests error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch contests' 
    });
  }
};

// Get single contest
export const getContest = async (req, res) => {
  try {
    const { id } = req.params;

    const contest = await Contest.findOne({
      where: { id, isActive: true },
      include: [{
        model: Problem,
        as: 'problems',
        through: { attributes: ['order', 'points'] }
      }]
    });

    if (!contest) {
      return res.status(404).json({ 
        success: false,
        message: 'Contest not found' 
      });
    }

    res.json({
      success: true,
      data: { contest }
    });
  } catch (error) {
    console.error('Get contest error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch contest' 
    });
  }
};

// Create contest (Admin only)
export const createContest = async (req, res) => {
  try {
    const { problems, ...contestData } = req.body;

    const contest = await Contest.create({
      ...contestData,
      createdBy: req.user.id,
      slug: contestData.title.toLowerCase().replace(/\s+/g, '-')
    });

    // Add problems to contest
    if (problems && problems.length > 0) {
      const contestProblems = problems.map((p, index) => ({
        contestId: contest.id,
        problemId: p.problemId,
        order: p.order || index + 1,
        points: p.points || 100
      }));

      await ContestProblem.bulkCreate(contestProblems);
    }

    res.status(201).json({
      success: true,
      message: 'Contest created successfully',
      data: { contest }
    });
  } catch (error) {
    console.error('Create contest error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to create contest' 
    });
  }
};

// Update contest (Admin only)
export const updateContest = async (req, res) => {
  try {
    const { id } = req.params;

    const contest = await Contest.findByPk(id);

    if (!contest) {
      return res.status(404).json({ 
        success: false,
        message: 'Contest not found' 
      });
    }

    await contest.update(req.body);

    res.json({
      success: true,
      message: 'Contest updated successfully',
      data: { contest }
    });
  } catch (error) {
    console.error('Update contest error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to update contest' 
    });
  }
};
