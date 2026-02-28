import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import User from './User.js';

const EmailOTP = sequelize.define('EmailOTP', {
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
  otp: {
    type: DataTypes.STRING(6),
    allowNull: false
  },
  isUsed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: false
  }
}, {
  timestamps: true
});

// Associations
User.hasMany(EmailOTP, { foreignKey: 'userId', onDelete: 'CASCADE' });
EmailOTP.belongsTo(User, { foreignKey: 'userId' });

export default EmailOTP;
