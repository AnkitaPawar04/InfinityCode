import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import User from './User.js';
import Contest from './Contest.js';

/**
 * ContestViolation – stores every focus/tab/fullscreen violation
 * that occurs while a user is in a live contest room.
 * Used by the Locked Mode module (ContestGuard).
 */
const ContestViolation = sequelize.define('ContestViolation', {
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
  // Type of violation: 'tab_switch' | 'blur' | 'fullscreen_exit' | 'refresh' | 'route_change'
  violationType: {
    type: DataTypes.ENUM(
      'tab_switch',
      'blur',
      'fullscreen_exit',
      'refresh',
      'route_change'
    ),
    allowNull: false,
    defaultValue: 'tab_switch'
  },
  // Cumulative count at the time this row was written
  count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  // e.g. 'warning' | 'final_warning' | 'auto_submit'
  action: {
    type: DataTypes.ENUM('warning', 'final_warning', 'auto_submit'),
    allowNull: false,
    defaultValue: 'warning'
  },
  // UTC timestamp of the violation event
  occurredAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: true,
  tableName: 'ContestViolations',
  indexes: [
    { fields: ['userId', 'contestId'] },
    { fields: ['contestId'] }
  ]
});

// Associations
User.hasMany(ContestViolation, { foreignKey: 'userId', as: 'violations' });
ContestViolation.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Contest.hasMany(ContestViolation, { foreignKey: 'contestId', as: 'violations' });
ContestViolation.belongsTo(Contest, { foreignKey: 'contestId', as: 'contest' });

export default ContestViolation;
