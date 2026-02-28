import Assessment from '../models/Assessment.js';
import AssessmentResult from '../models/AssessmentResult.js';
import { calculate, analyseWeakTopics, growthCurve } from '../analytics/scoreCalculator.js';

// ─── ADMIN: Create assessment ───────────────────────────────
export const createAssessment = async (req, res) => {
  try {
    const { title, description, difficulty, duration, totalMarks, passingMarks,
            questions, startTime, endTime, tags, language, category } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Title is required' });
    if (!questions || !Array.isArray(questions) || questions.length === 0)
      return res.status(400).json({ success: false, message: 'At least one question is required' });

    const assessment = await Assessment.create({
      title, description, difficulty, duration, totalMarks, passingMarks,
      questions, startTime, endTime, tags: tags || [],
      language: language || 'general', category: category || null,
      createdBy: req.user.id
    });
    res.status(201).json({ success: true, data: assessment });
  } catch (err) {
    console.error('createAssessment error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── ADMIN: Get all assessments (with submission count) ──────
export const getAllAssessmentsAdmin = async (req, res) => {
  try {
    const assessments = await Assessment.findAll({ order: [['createdAt', 'DESC']] });
    // attach attempt count
    const data = await Promise.all(assessments.map(async a => {
      const attempts = await AssessmentResult.count({ where: { assessmentId: a.id } });
      return { ...a.toJSON(), attempts };
    }));
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── ADMIN: Update assessment ────────────────────────────────
export const updateAssessment = async (req, res) => {
  try {
    const { id } = req.params;
    const assessment = await Assessment.findByPk(id);
    if (!assessment) return res.status(404).json({ success: false, message: 'Not found' });
    await assessment.update(req.body);
    res.json({ success: true, data: assessment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── ADMIN: Delete assessment ────────────────────────────────
export const deleteAssessment = async (req, res) => {
  try {
    const { id } = req.params;
    const assessment = await Assessment.findByPk(id);
    if (!assessment) return res.status(404).json({ success: false, message: 'Not found' });
    await assessment.destroy();
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── ADMIN: Get results for an assessment ───────────────────
export const getAssessmentResults = async (req, res) => {
  try {
    const { id } = req.params;
    const results = await AssessmentResult.findAll({
      where: { assessmentId: id },
      order: [['score', 'DESC']]
    });
    res.json({ success: true, data: results });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── USER: Get all active assessments ───────────────────────
export const getPublicAssessments = async (req, res) => {
  try {
    const { language, difficulty } = req.query;
    const where = { isActive: true };
    if (language)   where.language   = language;
    if (difficulty) where.difficulty = difficulty;

    const assessments = await Assessment.findAll({
      where,
      order: [['createdAt', 'DESC']]
    });
    // add questionCount, strip questions (don't leak answers)
    const data = assessments.map(a => {
      const j = a.toJSON();
      const questionCount = (j.questions || []).length;
      delete j.questions;
      return { ...j, questionCount };
    });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── USER: Get single assessment (questions without correct answer) ──
export const getAssessmentForUser = async (req, res) => {
  try {
    const { id } = req.params;
    const assessment = await Assessment.findByPk(id);
    if (!assessment || !assessment.isActive)
      return res.status(404).json({ success: false, message: 'Assessment not found' });

    // strip correct answer index before sending
    const safe = assessment.toJSON();
    safe.questionCount = safe.questions.length;
    safe.questions = safe.questions.map(({ question, options, marks, type }) => ({ question, options, marks, type: type || 'mcq' }));
    res.json({ success: true, data: safe });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── USER: Submit answers ────────────────────────────────────
export const submitAssessment = async (req, res) => {
  try {
    const { id } = req.params;
    const { answers = {}, timeTaken = 0, violations = 0, note } = req.body;

    const assessment = await Assessment.findByPk(id);
    if (!assessment) return res.status(404).json({ success: false, message: 'Assessment not found' });

    // Allow re-submission only if previous attempt was auto-submitted due to violations
    const existing = await AssessmentResult.findOne({ where: { assessmentId: id, userId: req.user.id } });
    if (existing) return res.status(400).json({ success: false, message: 'Already submitted' });

    // ── Use scoreCalculator analytics engine ─────────────────
    const totalDuration = (assessment.duration || 60) * 60;  // minutes → seconds
    const calc = calculate({
      questions: assessment.questions,
      answers,
      timeTaken,
      violations,
      totalDuration,
    });

    const passed = calc.score >= (assessment.passingMarks || 0);

    const result = await AssessmentResult.create({
      assessmentId:   id,
      userId:         req.user.id,
      answers,
      score:          calc.score,
      passed,
      timeTaken,
      violations,
      percentage:     calc.percentage,
      rank:           calc.rank,
      feedback:       calc.feedback,
      correct:        calc.correct,
      wrong:          calc.wrong,
      skipped:        calc.skipped,
      totalQuestions: calc.totalQuestions,
    });

    res.json({
      success: true,
      data: {
        ...calc,
        passed,
        timeTaken,          // surface for ResultPage
        totalMarks: assessment.totalMarks,
        result,
        assessment: {
          id:    assessment.id,
          title: assessment.title,
          language: assessment.language,
          difficulty: assessment.difficulty,
          passingMarks: assessment.passingMarks,
        },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── USER: Get my result for a specific assessment ───────────
export const getMyResult = async (req, res) => {
  try {
    const { id } = req.params;
    const [result, assessment] = await Promise.all([
      AssessmentResult.findOne({ where: { assessmentId: id, userId: req.user.id } }),
      Assessment.findByPk(id, { attributes: ['id', 'title', 'language', 'difficulty', 'duration', 'totalMarks', 'passingMarks'] }),
    ]);
    res.json({
      success: true,
      result:  result || null,
      assessment: assessment ? assessment.toJSON() : null,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── USER: Personal analytics (weak topics + growth curve) ───
export const getMyAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch all user's results joined with assessment language
    const results = await AssessmentResult.findAll({
      where: { userId },
      order: [['createdAt', 'ASC']],
    });

    if (!results.length) {
      return res.json({ success: true, data: { weakTopics: [], growthCurve: [], summary: { attempts: 0, passed: 0, avgScore: 0 } } });
    }

    // Attach language from Assessment
    const assessmentIds = [...new Set(results.map(r => r.assessmentId))];
    const assessments   = await Assessment.findAll({
      where: { id: assessmentIds },
      attributes: ['id', 'language'],
    });
    const langMap = Object.fromEntries(assessments.map(a => [a.id, a.language]));

    const enriched = results.map(r => ({
      ...r.toJSON(),
      language: langMap[r.assessmentId] || 'general',
    }));

    // Summary stats
    const passed  = enriched.filter(r => r.passed).length;
    const avgScore = Math.round(enriched.reduce((s, r) => s + (r.percentage || 0), 0) / enriched.length);

    res.json({
      success: true,
      data: {
        weakTopics:  analyseWeakTopics(enriched),
        growthCurve: growthCurve(enriched),
        summary: {
          attempts: enriched.length,
          passed,
          avgScore,
          successRate: Math.round((passed / enriched.length) * 100),
        },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
