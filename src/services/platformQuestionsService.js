import { Question, QuestionTestCase, Submission } from '../models/index.js';
import { Op } from 'sequelize';
import AppError from '../utils/AppError.js';

export const getPlatformQuestions = async ({
  userId,
  search,
  difficulty,
  topic,
  page = 1,
  limit = 10,
}) => {
  const publicQuestionWhere = {
    status: 'published',
    visibility: 'public',
    organisationId: null,
  };

  const where = {
    ...publicQuestionWhere,
  };

  if (search) {
    where.title = {
      [Op.iLike]: `%${search}%`,
    };
  }

  if (difficulty) {
    where.difficulty = difficulty;
  }

  if (topic) {
    where.topicTags = {
      [Op.contains]: [topic],
    };
  }

  const offset = (page - 1) * limit;

  const [
    { count, rows },
    acceptedSubmissions,
  ] = await Promise.all([
    Question.findAndCountAll({
      where,
      distinct: true,
      attributes: [
        'id',
        'title',
        'description',
        'difficulty',
        'topicTags',
        'marks',
        'inputFormat',
        'outputFormat',
        'constraints',
        'createdAt',
      ],
      include: [
        {
          model: QuestionTestCase,
          as: 'testCases',
          where: {
            type: 'visible',
          },
          attributes: [
            'id',
            'input',
            'expectedOutput',
            'order',
          ],
          required: false,
        },
      ],
      order: [
        ['createdAt', 'DESC'],
        ['id', 'ASC'],
      ],
      limit,
      offset,
    }),

    Submission.findAll({
      where: {
        userId,
        status: 'accepted',
      },
      attributes: ['questionId'],
      group: ['questionId'],
      raw: true,
    }),
  ]);

  const solvedQuestionIds = new Set(
    acceptedSubmissions.map(
      (submission) => submission.questionId,
    ),
  );

  const questions = rows.map((question) => ({
    ...question.toJSON(),
    isSolved: solvedQuestionIds.has(question.id),
  }));

  const solvedQuestions = await Question.count({
    where: {
      ...publicQuestionWhere,
      id: {
        [Op.in]: [...solvedQuestionIds],
      },
    },
  });

  return {
    questions,
    solvedQuestions,
    pagination: {
      totalQuestions: count,
      currentPage: page,
      totalPages: Math.ceil(count / limit),
      pageSize: limit,
    },
  };
};

export const getAdminPlatformQuestions = async () => {
  const questions = await Question.findAll({
    where: {
      visibility: 'public',
      organisationId: null,
    },
    attributes: [
      'id',
      'title',
      'difficulty',
      'topicTags',
      'supportedLanguages',
      'marks',
      'status',
      'createdAt',
    ],
    order: [
      ['createdAt', 'DESC'],
    ],
  });

  return questions;
};

export const createPlatformQuestion = async ({
  userId,
  title,
  description,
  difficulty,
  inputFormat,
  outputFormat,
  constraints,
  marks,
  topicTags,
  supportedLanguages,
}) => {
  const question = await Question.create({
    organisationId: null,
    createdByUserId: userId,

    title: title.trim(),
    description: description.trim(),
    difficulty,
    inputFormat: inputFormat.trim(),
    outputFormat: outputFormat.trim(),
    constraints: constraints.trim(),
    marks,
    topicTags: topicTags.map((tag) => tag.trim()),
    supportedLanguages,

    status: 'draft',
    visibility: 'public',
  });

  return question;
};

export const publishPlatformQuestion = async ({
  questionId,
}) => {
  return Question.sequelize.transaction(
    async (transaction) => {
      const question = await Question.findOne({
        where: {
          id: questionId,
          organisationId: null,
          visibility: 'public',
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!question) {
        throw new AppError('Platform question not found',404);
      }

      if (question.status !== 'draft') {
        throw new AppError('Only draft questions can be published',400);
      }

      const requiredFields = [
        'title',
        'description',
        'inputFormat',
        'outputFormat',
        'constraints',
      ];

      for (const field of requiredFields) {
        if (!question[field]?.trim()) {
          throw new AppError(
            `${field} is required before publishing`,
            400,
          );
        }
      }

      const testCases = await QuestionTestCase.findAll({
        where: { questionId },
        attributes: ['id', 'type'],
        transaction,
      });

      const hasVisibleCase = testCases.some(
        (testCase) => testCase.type === 'visible',
      );

      const hasHiddenCase = testCases.some(
        (testCase) => testCase.type === 'hidden',
      );

      if (!hasVisibleCase) {
        throw new AppError('At least one visible test case is required',400);
      }

      if (!hasHiddenCase) {
        throw new AppError(
          'At least one hidden test case is required',
          400,
        );
      }

      await question.update(
        { status: 'published' },
        { transaction },
      );

      return question;
    },
  );
};


export const deletePlatformQuestion = async ({ questionId }) => {
  const question = await Question.findOne({
    where: {
      id: questionId,
      organisationId: null,
    },
  });

  if (!question) {
    throw new AppError('Platform question not found', 404);
  }

  if (question.status !== 'draft') {
    throw new AppError('Only draft platform questions can be removed', 400);
  }

  await question.destroy();

  return question;
};

export const getPlatformQuestionById = async (questionId) => {
  const question = await Question.findOne({
    where: {
      id: questionId,
      status: 'published',
      visibility: 'public',
      organisationId: null,
    },
    attributes: [
      'id',
      'title',
      'description',
      'difficulty',
      'topicTags',
      'marks',
      'inputFormat',
      'outputFormat',
      'constraints',
      'supportedLanguages',
    ],
    include: [
      {
        model: QuestionTestCase,
        as: 'testCases',
        where: {
          type: 'visible',
        },
        attributes: [
          'id',
          'input',
          'expectedOutput',
          'order',
        ],
        required: false,
      },
    ],
    order: [
      [{ model: QuestionTestCase, as: 'testCases' }, 'order', 'ASC'],
    ],
  });

  if (!question) {
    throw new AppError('Question not found', 404);
  }

  return question;
};

export const getAdminPlatformQuestion = async ({
  questionId,
}) => {
  const question = await Question.findOne({
    where: {
      id: questionId,
      organisationId: null,
      visibility: 'public',
    },
  });

  if (!question) {
    throw new AppError('Platform question not found', 404);
  }

  return question;
};
export const updatePlatformQuestion = async ({
  questionId,
  title,
  description,
  difficulty,
  inputFormat,
  outputFormat,
  constraints,
  marks,
  topicTags,
  supportedLanguages,
}) => {
  return Question.sequelize.transaction(
    async (transaction) => {
      const question = await Question.findOne({
        where: {
          id: questionId,
          organisationId: null,
          visibility: 'public',
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!question) {
        throw new AppError(
          'Platform question not found',
          404,
        );
      }

      if (question.status !== 'draft') {
        throw new AppError(
          'Only draft questions can be edited',
          400,
        );
      }

      await question.update({
        title: title.trim(),
        description: description.trim(),
        difficulty,
        inputFormat: inputFormat.trim(),
        outputFormat: outputFormat.trim(),
        constraints: constraints.trim(),
        marks,
        topicTags: topicTags.map((tag) => tag.trim()),
        supportedLanguages,
      }, {
        transaction,
      });

      return question;
    },
  );
};
