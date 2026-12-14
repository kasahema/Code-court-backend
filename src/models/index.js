import { User } from './user.js';
import { Organisation } from './organisation.js';
import { OrganisationMember } from './organisationMember.js';
import { OrganisationInvitation } from './organisationInvitation.js';
import Question from './question.js';
import QuestionTestCase from './questionTestCase.js';
import Assessment from './assessment.js';
import AssessmentQuestion from './assessmentQuestion.js';
import AssessmentInvitation from './assessmentInvitation.js';
import AssessmentAttempt from './assessmentAttempt.js';
import AssessmentAnswer from './assessmentAnswer.js';
import Submission from './plaformQuesSubmission.js';
import AssessmentQuestionSubmission from './assessmentQuestionSubmission.js';
import AssessmentIntegrityEvent from './assessmentIntegrityEvent.js';

User.hasMany(OrganisationMember, {
  foreignKey: 'userId',
  as: 'memberships',
});

OrganisationMember.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

Organisation.hasMany(OrganisationMember, {
  foreignKey: 'organisationId',
  as: 'members',
});

OrganisationMember.belongsTo(Organisation, {
  foreignKey: 'organisationId',
  as: 'organisation',
});

User.belongsToMany(Organisation, {
  through: OrganisationMember,
  foreignKey: 'userId',
  otherKey: 'organisationId',
  as: 'organisations',
});

Organisation.belongsToMany(User, {
  through: OrganisationMember,
  foreignKey: 'organisationId',
  otherKey: 'userId',
  as: 'users',
});


Organisation.hasMany(OrganisationInvitation, {
  foreignKey: 'organisationId',
  as: 'invitations',
});

OrganisationInvitation.belongsTo(Organisation, {
  foreignKey: 'organisationId',
  as: 'organisation',
});

User.hasMany(OrganisationInvitation, {
  foreignKey: 'invitedByUserId',
  as: 'sentOrganisationInvitations',
});

OrganisationInvitation.belongsTo(User, {
  foreignKey: 'invitedByUserId',
  as: 'invitedBy',
});

User.hasMany(OrganisationInvitation, {
  foreignKey: 'userId',
  as: 'receivedOrganisationInvitations',
});

OrganisationInvitation.belongsTo(User, {
  foreignKey: 'userId',
  as: 'invitedUser',
});

Organisation.hasMany(Question, {
  foreignKey: 'organisationId',
  as: 'questions',
});

Question.belongsTo(Organisation, {
  foreignKey: 'organisationId',
  as: 'organisation',
});

User.hasMany(Question, {
  foreignKey: 'createdByUserId',
  as: 'createdQuestions',
});

Question.belongsTo(User, {
  foreignKey: 'createdByUserId',
  as: 'author',
});

Question.hasMany(QuestionTestCase, {
  foreignKey: 'questionId',
  as: 'testCases',
});

QuestionTestCase.belongsTo(Question, {
  foreignKey: 'questionId',
  as: 'question',
});
Organisation.hasMany(Assessment, {
  foreignKey: 'organisationId',
  as: 'assessments',
});

Assessment.belongsTo(Organisation, {
  foreignKey: 'organisationId',
  as: 'organisation',
});

User.hasMany(Assessment, {
  foreignKey: 'createdByUserId',
  as: 'createdAssessments',
});

Assessment.belongsTo(User, {
  foreignKey: 'createdByUserId',
  as: 'creator',
});

Assessment.hasMany(AssessmentQuestion, {
  foreignKey: 'assessmentId',
  as: 'assessmentQuestions',
});

AssessmentQuestion.belongsTo(Assessment, {
  foreignKey: 'assessmentId',
  as: 'assessment',
});

Question.hasMany(AssessmentQuestion, {
  foreignKey: 'questionId',
  as: 'assessmentQuestions',
});

AssessmentQuestion.belongsTo(Question, {
  foreignKey: 'questionId',
  as: 'question',
});

Assessment.hasMany(AssessmentInvitation, {
  foreignKey: 'assessmentId',
  as: 'invitations',
});

AssessmentInvitation.belongsTo(Assessment, {
  foreignKey: 'assessmentId',
  as: 'assessment',
});

User.hasMany(AssessmentInvitation, {
  foreignKey: 'candidateUserId',
  as: 'assessmentInvitations',
});

AssessmentInvitation.belongsTo(User, {
  foreignKey: 'candidateUserId',
  as: 'candidate',
});

User.hasMany(AssessmentInvitation, {
  foreignKey: 'invitedByUserId',
  as: 'sentAssessmentInvitations',
});

AssessmentInvitation.belongsTo(User, {
  foreignKey: 'invitedByUserId',
  as: 'inviter',
});

Assessment.hasMany(AssessmentAttempt, {
  foreignKey: 'assessmentId',
  as: 'attempts',
});

AssessmentAttempt.belongsTo(Assessment, {
  foreignKey: 'assessmentId',
  as: 'assessment',
});

User.hasMany(AssessmentAttempt, {
  foreignKey: 'candidateUserId',
  as: 'assessmentAttempts',
});

AssessmentAttempt.belongsTo(User, {
  foreignKey: 'candidateUserId',
  as: 'candidate',
});
AssessmentAttempt.hasMany(AssessmentAnswer, {
  foreignKey: 'attemptId',
  as: 'answers',
});

AssessmentAnswer.belongsTo(AssessmentAttempt, {
  foreignKey: 'attemptId',
  as: 'attempt',
});

AssessmentQuestion.hasMany(AssessmentAnswer, {
  foreignKey: 'assessmentQuestionId',
  as: 'answers',
});

AssessmentAnswer.belongsTo(AssessmentQuestion, {
  foreignKey: 'assessmentQuestionId',
  as: 'assessmentQuestion',
});

User.hasMany(Submission, {
  foreignKey: 'userId',
  as: 'submissions',
});

Submission.belongsTo(User, {
  foreignKey: 'userId',
  as: 'candidate',
});

Question.hasMany(Submission, {
  foreignKey: 'questionId',
  as: 'submissions',
});

Submission.belongsTo(Question, {
  foreignKey: 'questionId',
  as: 'question',
});

AssessmentAttempt.hasMany(
  AssessmentQuestionSubmission,
  {
    foreignKey: 'attemptId',
    as: 'questionSubmissions',
  },
);

AssessmentQuestionSubmission.belongsTo(
  AssessmentAttempt,
  {
    foreignKey: 'attemptId',
    as: 'attempt',
  },
);

AssessmentQuestion.hasMany(
  AssessmentQuestionSubmission,
  {
    foreignKey: 'assessmentQuestionId',
    as: 'submissions',
  },
);

AssessmentQuestionSubmission.belongsTo(
  AssessmentQuestion,
  {
    foreignKey: 'assessmentQuestionId',
    as: 'assessmentQuestion',
  },
);
AssessmentAttempt.hasMany(AssessmentIntegrityEvent, {
  foreignKey: 'attemptId',
  as: 'integrityEvents',
  onDelete: 'RESTRICT',
});

AssessmentIntegrityEvent.belongsTo(AssessmentAttempt, {
  foreignKey: 'attemptId',
  as: 'attempt',
  onDelete: 'RESTRICT',
});

AssessmentQuestion.hasMany(AssessmentIntegrityEvent, {
  foreignKey: 'assessmentQuestionId',
  as: 'integrityEvents',
  onDelete: 'RESTRICT',
});

AssessmentIntegrityEvent.belongsTo(AssessmentQuestion, {
  foreignKey: 'assessmentQuestionId',
  as: 'assessmentQuestion',
  onDelete: 'RESTRICT',
});

export {
  User,
  Organisation,
  OrganisationMember,
  OrganisationInvitation,
  Question,
  QuestionTestCase,
  Assessment,
  AssessmentQuestion,
  AssessmentInvitation,
  AssessmentAttempt,
  AssessmentAnswer,
  Submission,
  AssessmentQuestionSubmission,
  AssessmentIntegrityEvent,
};
