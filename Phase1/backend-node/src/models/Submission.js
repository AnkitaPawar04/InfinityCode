import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import User from './User.js';
import Problem from './Problem.js';
import Contest from './Contest.js';

const Submission = sequelize.define('Submission', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  problemId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Problems',
      key: 'id'
    }
  },
  contestId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'Contests',
      key: 'id'
    }
  },
  language: {
    type: DataTypes.ENUM('javascript', 'python', 'java', 'cpp', 'c'),
    allowNull: false
  },
  code: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM(
      'pending',
      'running',
      'accepted',
      'wrong_answer',
      'time_limit_exceeded',
      'memory_limit_exceeded',
      'runtime_error',
      'compilation_error'
    ),
    defaultValue: 'pending'
  },
  runtime: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Runtime in milliseconds'
  },
  memory: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Memory used in KB'
  },
  testCasesPassed: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  totalTestCases: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  error: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  points: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  timestamps: true,
  indexes: [
    { fields: ['userId'] },
    { fields: ['problemId'] },
    { fields: ['status'] }
  ]
});

// Associations
User.hasMany(Submission, { foreignKey: 'userId', as: 'submissions' });
Submission.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Problem.hasMany(Submission, { foreignKey: 'problemId', as: 'submissions' });
Submission.belongsTo(Problem, { foreignKey: 'problemId', as: 'problem' });

Contest.hasMany(Submission, { foreignKey: 'contestId', as: 'submissions' });
Submission.belongsTo(Contest, { foreignKey: 'contestId', as: 'contest' });

export default Submission;
