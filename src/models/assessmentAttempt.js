
import { DataTypes } from 'sequelize';
import { sequelize } from '../connection/database.js';

const AssessmentAttempt = sequelize.define(
  'AssessmentAttempt',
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
    candidateUserId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    startedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    deadlineAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('in_progress', 'submitted', 'expired'),
      allowNull: false,
      defaultValue: 'in_progress',
    },
    totalEarnedMarks: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    totalPossibleMarks: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    resultsReleasedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    judgingStatus: {
      type: DataTypes.ENUM(
        'pending',
        'completed',
        'failed',
      ),
      allowNull: false,
      defaultValue: 'pending',
    },
    reviewerNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: null,
    },
  },
  {
    tableName: 'assessment_attempts',
    timestamps: true,
    paranoid: true,
    indexes: [
      {
        unique: true,
        fields: ['assessmentId', 'candidateUserId'],
      },
    ],
  },
);

export default AssessmentAttempt;
