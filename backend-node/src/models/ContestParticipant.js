import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import User from './User.js';
import Contest from './Contest.js';

/**
 * ContestParticipant – tracks every user who has joined a contest.
 * Stores their current session state (active / auto_submitted / disqualified).
 */
const ContestParticipant = sequelize.define('ContestParticipant', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'Users', key: 'id' },
    onDelete: 'CASCADE'
  },
  contestId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'Contests', key: 'id' },
    onDelete: 'CASCADE'
  },
  // When the user entered the contest room
  joinedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  // When the user left / was auto-submitted
  exitedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  // active | auto_submitted | disqualified | completed
  sessionStatus: {
    type: DataTypes.ENUM('active', 'auto_submitted', 'disqualified', 'completed'),
    allowNull: false,
    defaultValue: 'active'
  },
  // Total violations across the session
  totalViolations: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  // Problems solved count
  problemsSolved: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  // Total score
  score: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  // Final rank (set after contest ends)
  rank: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  timestamps: true,
  tableName: 'ContestParticipants',
  indexes: [
    { unique: true, fields: ['userId', 'contestId'] },
    { fields: ['contestId'] }
  ]
});

// Associations
User.hasMany(ContestParticipant, { foreignKey: 'userId', as: 'contestParticipations' });
ContestParticipant.belongsTo(User, { foreignKey: 'userId', as: 'participant' });

Contest.hasMany(ContestParticipant, { foreignKey: 'contestId', as: 'participants' });
ContestParticipant.belongsTo(Contest, { foreignKey: 'contestId', as: 'contest' });

export default ContestParticipant;
