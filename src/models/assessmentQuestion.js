
import { DataTypes } from 'sequelize';
import { sequelize } from '../connection/database.js';

const AssessmentQuestion = sequelize.define(
  'AssessmentQuestion',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    assessmentId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    questionId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
    marks: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
  },
  {
    tableName: 'assessment_questions',
    timestamps: true,
    paranoid: true,
    indexes: [
      {
        fields: ['assessmentId', 'questionId'],
      },
      {
        fields: ['assessmentId', 'order'],
      },
    ],
  },
);

export default AssessmentQuestion;
