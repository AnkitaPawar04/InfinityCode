import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import User from './User.js';

const Problem = sequelize.define('Problem', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  slug: {
    type: DataTypes.STRING(250),
    allowNull: false,
    unique: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  difficulty: {
    type: DataTypes.ENUM('Easy', 'Medium', 'Hard'),
    allowNull: false
  },
  tags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  inputFormat: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  outputFormat: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  constraints: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  examples: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  testCases: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  timeLimit: {
    type: DataTypes.INTEGER,
    defaultValue: 2000, // milliseconds
    comment: 'Time limit in milliseconds'
  },
  memoryLimit: {
    type: DataTypes.INTEGER,
    defaultValue: 256, // MB
    comment: 'Memory limit in MB'
  },
  points: {
    type: DataTypes.INTEGER,
    defaultValue: 100
  },
  acceptanceRate: {
    type: DataTypes.FLOAT,
    defaultValue: 50.0
  },
  acceptedCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  submissionCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  createdBy: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  hints: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  followUp: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  similarQuestions: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  companies: {
    type: DataTypes.JSON,
    defaultValue: []
  }
}, {
  timestamps: true
});

// Associations
User.hasMany(Problem, { foreignKey: 'createdBy', as: 'createdProblems' });
Problem.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

export default Problem;
