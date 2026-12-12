import { DataTypes } from 'sequelize';
import { sequelize } from '../connection/database.js';

export const OrganisationInvitation = sequelize.define(
  'OrganisationInvitation',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },

    organisationId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    invitedByUserId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    userId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      validate: {
        isEmail: true,
      },
    },

    roles: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: false,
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

    tokenHash: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },

    status: {
      type: DataTypes.ENUM(
        'pending',
        'accepted',
        'declined',
        'revoked',
        'expired',
      ),
      allowNull: false,
      defaultValue: 'pending',
    },

    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },

    acceptedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },

  {
    tableName: 'organisation_invitations',
    timestamps: true,
    paranoid: true,
    indexes: [
      {
        name: 'unique_pending_organisation_invitation',
        unique: true,
        fields: ['organisationId', 'email'],
        where: {
          status: 'pending',
          deletedAt: null,
        },
      },
    ],
  },
);
