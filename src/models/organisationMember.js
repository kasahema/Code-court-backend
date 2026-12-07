import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/database.js';

export const OrganisationMember = sequelize.define(
  'OrganisationMember',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },

    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    organisationId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    role: {
      type: DataTypes.ENUM(
        'org_admin',
        'question_author',
        'reviewer',
        'candidate',
      ),
      allowNull: false,
      defaultValue: 'candidate',
    },

    status: {
      type: DataTypes.ENUM(
        'active',
        'invited',
        'suspended',
      ),
      allowNull: false,
      defaultValue: 'active',
    },

  },
  {
    tableName: 'organisation_members',
    timestamps: true,
    paranoid: true,
    indexes: [
      {
        unique: true,
        fields: ['userId', 'organisationId'],
      },
    ],
  },
);
