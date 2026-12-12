import { DataTypes } from 'sequelize';
import { sequelize } from '../connection/database.js';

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

    roles: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: false,
      defaultValue: ['question_author'],
      validate: {
        isValidRoles(value) {
          const allowedRoles = [
            'org_admin',
            'question_author',
            'reviewer',
          ];

          if (
            !Array.isArray(value) ||
            value.length === 0 ||
            value.some((role) => !allowedRoles.includes(role))
          ) {
            throw new Error('Invalid organisation roles');
          }
        },
      },
    },

    status: {
      type: DataTypes.ENUM('active', 'invited'),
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
