import Problem from '../models/Problem.js';
import { Op, fn, col } from 'sequelize';

// Get all problems
export const getProblems = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      difficulty, 
      tags, 
      search 
    } = req.query;

    const offset = (page - 1) * limit;
    const where = { isActive: true };

    if (difficulty) {
      where.difficulty = difficulty;
    }

    if (tags) {
      where.tags = {
        [Op.overlap]: Array.isArray(tags) ? tags : [tags]
      };
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const [{ count, rows }, rawCounts] = await Promise.all([
      Problem.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['title', 'ASC']],
        attributes: { exclude: ['testCases'] }
      }),
      Problem.findAll({
        where: { isActive: true },
        attributes: ['difficulty', [fn('COUNT', col('id')), 'count']],
        group: ['difficulty'],
        raw: true
      })
    ]);

    const difficultyCounts = { Easy: 0, Medium: 0, Hard: 0 };
    rawCounts.forEach(({ difficulty, count: c }) => {
      if (difficulty in difficultyCounts) difficultyCounts[difficulty] = parseInt(c);
    });

    res.json({
      success: true,
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / parseInt(limit)),
      difficultyCounts,
      data: rows
    });
  } catch (error) {
    console.error('Get problems error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch problems' 
    });
  }
};

// Get single problem
export const getProblem = async (req, res) => {
  try {
    const { id } = req.params;

    const problem = await Problem.findOne({
      where: { id, isActive: true },
      attributes: { exclude: ['testCases'] }
    });

    if (!problem) {
      return res.status(404).json({ 
        success: false,
        message: 'Problem not found' 
      });
    }

    res.json({
      success: true,
      data: { problem }
    });
  } catch (error) {
    console.error('Get problem error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch problem' 
    });
  }
};

// Create problem (Admin only)
export const createProblem = async (req, res) => {
  try {
    const problemData = {
      ...req.body,
      createdBy: req.user.id,
      slug: req.body.title.toLowerCase().replace(/\s+/g, '-')
    };

    const problem = await Problem.create(problemData);

    res.status(201).json({
      success: true,
      message: 'Problem created successfully',
      data: { problem }
    });
  } catch (error) {
    console.error('Create problem error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to create problem' 
    });
  }
};

// Update problem (Admin only)
export const updateProblem = async (req, res) => {
  try {
    const { id } = req.params;

    const problem = await Problem.findByPk(id);

    if (!problem) {
      return res.status(404).json({ 
        success: false,
        message: 'Problem not found' 
      });
    }

    await problem.update(req.body);

    res.json({
      success: true,
      message: 'Problem updated successfully',
      data: { problem }
    });
  } catch (error) {
    console.error('Update problem error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to update problem' 
    });
  }
};

// Delete problem (Admin only)
export const deleteProblem = async (req, res) => {
  try {
    const { id } = req.params;

    const problem = await Problem.findByPk(id);

    if (!problem) {
      return res.status(404).json({ 
        success: false,
        message: 'Problem not found' 
      });
    }

    await problem.update({ isActive: false });

    res.json({
      success: true,
      message: 'Problem deleted successfully'
    });
  } catch (error) {
    console.error('Delete problem error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to delete problem' 
    });
  }
};
