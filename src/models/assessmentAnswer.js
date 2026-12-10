
import { DataTypes } from 'sequelize';
import { sequelize } from '../connection/database.js';

const AssessmentAnswer = sequelize.define(
  'AssessmentAnswer',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    attemptId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    assessmentQuestionId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    language: {
      type: DataTypes.ENUM('python', 'java'),
      allowNull: false,
      defaultValue:'python',
    },
    sourceCode: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    executionStatus: {
      type: DataTypes.ENUM(
        'pending',
        'accepted',
        'wrong_answer',
        'runtime_error',
        'time_limit_exceeded',
        'output_limit_exceeded',
        'error',
      ),
      allowNull: false,
      defaultValue: 'pending',
    },
    totalTestCases: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    passedTestCases: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    failedTestCases: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    earnedMarks: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    testCaseResults: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    evaluatedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'assessment_answers',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['attemptId', 'assessmentQuestionId'],
      },
    ],
  },
);

export default AssessmentAnswer;
