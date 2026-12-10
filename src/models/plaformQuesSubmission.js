
import { DataTypes } from 'sequelize';
import { sequelize } from '../connection/database.js';

const Submission = sequelize.define(
  'Submission',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    questionId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    language: {
      type: DataTypes.ENUM('python', 'java'),
      allowNull: false,
    },

    sourceCode: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    status: {
      type: DataTypes.ENUM(
        'accepted',
        'wrong_answer',
        'runtime_error',
        'time_limit_exceeded',
        'output_limit_exceeded',
        'compilation_error',
        'error',
      ),
      allowNull: false,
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

    testCaseResults: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
  },
  {
    tableName: 'submissions',
    timestamps: true,
    paranoid: true,
    indexes: [
      {
        fields: ['userId', 'questionId'],
      },
      {
        fields: ['userId', 'createdAt'],
      },
    ],
  },
);

export default Submission;
