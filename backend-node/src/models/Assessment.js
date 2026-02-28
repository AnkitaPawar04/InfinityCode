import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Assessment = sequelize.define('Assessment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  difficulty: {
    type: DataTypes.ENUM('Easy', 'Medium', 'Hard'),
    defaultValue: 'Medium'
  },
  duration: {           // minutes
    type: DataTypes.INTEGER,
    defaultValue: 60
  },
  totalMarks: {
    type: DataTypes.INTEGER,
    defaultValue: 100
  },
  passingMarks: {
    type: DataTypes.INTEGER,
    defaultValue: 40
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  questions: {
    // JSON array: [{ question, options: [str], correct: 0-3, marks: number }]
    type: DataTypes.JSON,
    defaultValue: []
  },
  createdBy: {
    type: DataTypes.UUID,
    allowNull: true
  },
  startTime: {
    type: DataTypes.DATE,
    allowNull: true
  },
  endTime: {
    type: DataTypes.DATE,
    allowNull: true
  },
  tags: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  language: {
    // java | cpp | python | javascript | cs | aptitude
    type: DataTypes.STRING(50),
    defaultValue: 'general'
  },
  category: {
    type: DataTypes.STRING(100),
    allowNull: true
  }
}, {
  tableName: 'assessments',
  timestamps: true
});

export default Assessment;
