
import { DataTypes } from 'sequelize';
import { sequelize } from '../connection/database.js';

const AssessmentInvitation = sequelize.define(
  'AssessmentInvitation',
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
    candidateEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: { isEmail: true },
    },
    candidateUserId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    invitedByUserId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    tableName: 'assessment_invitations',
    timestamps: true,
    paranoid: true,
    indexes: [
      {
        unique: true,
        fields: ['assessmentId', 'candidateEmail'],
      },
    ],
  },
);

export default AssessmentInvitation;
