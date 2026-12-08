import { DataTypes } from 'sequelize';
import { sequelize } from '../connection/database.js';

const QuestionTestCase = sequelize.define(
  'QuestionTestCase',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    questionId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    input: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    expectedOutput: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    type: {
      type: DataTypes.ENUM('visible', 'hidden'),
      allowNull: false,
    },

    explanation: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 1,
      },
    },
  },
  {
    tableName: 'question_test_cases',
    timestamps: true,
    paranoid: true,
  },
);

export default QuestionTestCase;
