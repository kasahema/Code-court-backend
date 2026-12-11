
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
