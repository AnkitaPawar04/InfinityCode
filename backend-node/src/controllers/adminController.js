import User from '../models/User.js';
import Problem from '../models/Problem.js';
import Submission from '../models/Submission.js';
import Contest from '../models/Contest.js';
import Assessment from '../models/Assessment.js';
import AssessmentResult from '../models/AssessmentResult.js';
import { Op } from 'sequelize';

// ─── Platform Stats ──────────────────────────────────────────
export const getStats = async (req, res) => {
  try {
    const [totalUsers, totalProblems, totalSubmissions, totalContests, totalAssessments] = await Promise.all([
      User.count({ where: { role: 'user' } }),
      Problem.count(),
      Submission.count(),
      Contest.count(),
      Assessment.count()
    ]);

    // Recent registrations (last 7 days)
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const newUsers = await User.count({ where: { createdAt: { [Op.gte]: since } } });

    // Submission verdict breakdown
    const acceptedCount = await Submission.count({ where: { status: 'accepted' } });

    res.json({
      success: true,
      data: {
        totalUsers,
        totalProblems,
        totalSubmissions,
        totalContests,
        totalAssessments,
        newUsers,
        acceptedCount,
        acceptanceRate: totalSubmissions > 0
          ? Math.round((acceptedCount / totalSubmissions) * 100) + '%'
          : '0%'
      }
    });
  } catch (err) {
    console.error('getStats error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── All Users (paginated) ───────────────────────────────────
export const getUsers = async (req, res) => {
  try {
    const page  = parseInt(req.query.page  || '1');
    const limit = parseInt(req.query.limit || '20');
    const search = req.query.search || '';

    const where = {};
    if (search) {
      where[Op.or] = [
        { username: { [Op.like]: `%${search}%` } },
        { email:    { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: ['id', 'username', 'email', 'role', 'isVerified', 'isPremium', 'rating', 'createdAt'],
      order: [['createdAt', 'DESC']],
      limit,
      offset: (page - 1) * limit
    });

    res.json({
      success: true,
      data: rows,
      total: count,
      page,
      totalPages: Math.ceil(count / limit)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Toggle User Role ────────────────────────────────────────
export const toggleUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    await user.update({ role: newRole });
    res.json({ success: true, data: { id: user.id, username: user.username, role: newRole } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Toggle User Premium ─────────────────────────────────────
export const toggleUserPremium = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    await user.update({ isPremium: !user.isPremium });
    res.json({ success: true, data: { id: user.id, isPremium: !user.isPremium } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── All Contests (admin view) ───────────────────────────────
export const getContests = async (req, res) => {
  try {
    const contests = await Contest.findAll({ order: [['startTime', 'DESC']] });
    res.json({ success: true, data: contests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Create Contest ──────────────────────────────────────────
export const createContest = async (req, res) => {
  try {
    const { title, description, startTime, endTime, maxParticipants } = req.body;
    if (!title || !startTime || !endTime)
      return res.status(400).json({ success: false, message: 'title, startTime, endTime are required' });

    // Generate unique slug
    const baseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${Date.now()}`;

    const contest = await Contest.create({
      title, description, slug,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      maxParticipants: maxParticipants || 500,
      createdBy: req.user.id,
      status: 'upcoming'
    });
    res.status(201).json({ success: true, data: contest });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Delete Contest ──────────────────────────────────────────
export const deleteContest = async (req, res) => {
  try {
    const { id } = req.params;
    const contest = await Contest.findByPk(id);
    if (!contest) return res.status(404).json({ success: false, message: 'Not found' });
    await contest.destroy();
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Recent Submissions ──────────────────────────────────────
export const getRecentSubmissions = async (req, res) => {
  try {
    const submissions = await Submission.findAll({
      order: [['createdAt', 'DESC']],
      limit: 30,
      attributes: ['id', 'userId', 'verdict', 'language', 'runtime', 'memory', 'createdAt']
    });
    // Attach usernames
    const userIds = [...new Set(submissions.map(s => s.userId))];
    const users = await User.findAll({ where: { id: userIds }, attributes: ['id', 'username'] });
    const userMap = Object.fromEntries(users.map(u => [u.id, u.username]));
    const data = submissions.map(s => ({ ...s.toJSON(), username: userMap[s.userId] || 'Unknown', verdict: s.status }));
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Problems (admin) ─────────────────────────────────────────
export const getProblems = async (req, res) => {
  try {
    const page   = parseInt(req.query.page  || '1');
    const limit  = parseInt(req.query.limit || '20');
    const search = req.query.search || '';
    const where  = {};
    if (search) where.title = { [Op.like]: `%${search}%` };
    const { count, rows } = await Problem.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit,
      offset: (page - 1) * limit,
      attributes: ['id', 'title', 'slug', 'difficulty', 'tags', 'isActive', 'submissionCount', 'acceptanceRate', 'createdAt']
    });
    res.json({ success: true, data: rows, total: count, totalPages: Math.ceil(count / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createProblem = async (req, res) => {
  try {
    const {
      title, description, difficulty, tags, inputFormat, outputFormat,
      constraints, examples, testCases, timeLimit, memoryLimit, points, hints, companies
    } = req.body;
    if (!title || !description || !difficulty)
      return res.status(400).json({ success: false, message: 'title, description and difficulty are required' });

    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    // Ensure unique slug
    const existing = await Problem.findOne({ where: { slug } });
    const finalSlug = existing ? `${slug}-${Date.now()}` : slug;

    const problem = await Problem.create({
      title, description, difficulty,
      slug: finalSlug,
      tags: tags || [],
      inputFormat, outputFormat, constraints,
      examples: examples || [],
      testCases: testCases || [],
      timeLimit: timeLimit || 2000,
      memoryLimit: memoryLimit || 256,
      points: points || 100,
      hints: hints || [],
      companies: companies || [],
      createdBy: req.user.id
    });
    res.status(201).json({ success: true, data: problem });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateProblem = async (req, res) => {
  try {
    const { id } = req.params;
    const problem = await Problem.findByPk(id);
    if (!problem) return res.status(404).json({ success: false, message: 'Problem not found' });
    await problem.update(req.body);
    res.json({ success: true, data: problem });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteProblem = async (req, res) => {
  try {
    const { id } = req.params;
    const problem = await Problem.findByPk(id);
    if (!problem) return res.status(404).json({ success: false, message: 'Problem not found' });
    await problem.destroy();
    res.json({ success: true, message: 'Problem deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const toggleProblemActive = async (req, res) => {
  try {
    const { id } = req.params;
    const problem = await Problem.findByPk(id);
    if (!problem) return res.status(404).json({ success: false, message: 'Problem not found' });
    await problem.update({ isActive: !problem.isActive });
    res.json({ success: true, data: { id: problem.id, isActive: !problem.isActive } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
