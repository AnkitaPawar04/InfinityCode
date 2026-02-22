import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import Contest from './Contest.js';
import Problem from './Problem.js';

const ContestProblem = sequelize.define('ContestProblem', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  contestId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Contests',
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
  order: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  points: {
    type: DataTypes.INTEGER,
    defaultValue: 100
  }
}, {
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['contestId', 'problemId']
    }
  ]
});

// Associations
Contest.belongsToMany(Problem, { 
  through: ContestProblem, 
  foreignKey: 'contestId',
  otherKey: 'problemId',
  as: 'problems'
});

Problem.belongsToMany(Contest, { 
  through: ContestProblem, 
  foreignKey: 'problemId',
  otherKey: 'contestId',
  as: 'contests'
});

export default ContestProblem;
