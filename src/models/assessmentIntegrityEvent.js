import { DataTypes } from 'sequelize';
import {sequelize} from '../connection/database.js';

const AssessmentIntegrityEvent = sequelize.define(
  'AssessmentIntegrityEvent',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    attemptId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'assessment_attempts',
        key: 'id',
      },
    },

    assessmentQuestionId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'assessment_questions',
        key: 'id',
      },
    },

    eventType: {
      type: DataTypes.ENUM(
        'tab_hidden',
        'tab_visible',
        'copy_attempt',
        'cut_attempt',
        'paste_attempt',
      ),
      allowNull: false,
    },
  },
  {
    tableName: 'assessment_integrity_events',
    timestamps: true,
    updatedAt: false,
    paranoid: false,

    indexes: [
      {
        name: 'integrity_attempt_created_at_idx',
        fields: ['attemptId', 'createdAt'],
      },
    ],
  },
);

export default AssessmentIntegrityEvent;
