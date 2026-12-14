
import { DataTypes } from 'sequelize';
import { sequelize } from '../connection/database.js';

const Assessment = sequelize.define(
  'Assessment',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    organisationId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    createdByUserId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    instructions: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    opensAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    closesAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    durationMinutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
    timeZone: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'asia/kolkata',
    },
    allowedLanguages: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: false,
      defaultValue: [],
    },
    restrictClipboard: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    trackTabVisibility: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    warnOnTabReturn: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    status: {
      type: DataTypes.ENUM('draft', 'published', 'archived'),
      allowNull: false,
      defaultValue: 'draft',
    },
  },
  {
    tableName: 'assessments',
    timestamps: true,
    paranoid: true,
  },
);

export default Assessment;
