
import { DataTypes } from 'sequelize';
import { sequelize } from '../connection/database.js';

const AssessmentQuestionSubmission = sequelize.define(
  'AssessmentQuestionSubmission',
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
    },

    sourceCode: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    submittedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },

    judgingStatus: {
      type: DataTypes.ENUM(
        'running',
        'completed',
        'failed',
      ),
      allowNull: false,
      defaultValue: 'running',
    },

    verdict: {
      type: DataTypes.STRING,
      allowNull: true,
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

    isCounting: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    evaluatedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'assessment_question_submissions',
    timestamps: true,

    indexes: [
      {
        name: 'aqs_attempt_question_idx',
        fields: ['attemptId', 'assessmentQuestionId'],
      },
      {
        name: 'aqs_attempt_judging_idx',
        fields: ['attemptId', 'judgingStatus'],
      },
      {
        name: 'aqs_counting_submission_idx',
        unique: true,
        fields: ['attemptId', 'assessmentQuestionId'],
        where: {
          isCounting: true,
        },
      },
    ],
  },
);

export default AssessmentQuestionSubmission;
