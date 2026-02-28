import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

// Tracks a user's attempt at an assessment
const AssessmentResult = sequelize.define('AssessmentResult', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  assessmentId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  answers: {
    // JSON: { [qIndex]: selectedOption }
    type: DataTypes.JSON,
    defaultValue: {}
  },
  score: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  passed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  timeTaken: {    // seconds
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  violations: {   // anti-cheat violation count
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  percentage: {   // 0-100 calculated by scoreCalculator
    type: DataTypes.FLOAT,
    defaultValue: 0
  },
  rank: {         // S / A / B / C / D / F
    type: DataTypes.STRING(2),
    allowNull: true
  },
  feedback: {     // human-readable performance label
    type: DataTypes.STRING(100),
    allowNull: true
  },
  correct: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  wrong: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  skipped: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  totalQuestions: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  submittedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'assessment_results',
  timestamps: true
});

export default AssessmentResult;
