import {
  createAssessmentInvitation,
  getAssessmentInvitations,
  getCandidateAssessmentInvitations,
} from '../services/index.js';

export const createAssessmentInvitationController = async (req,res,next) => {
  try {
    const invitation = await createAssessmentInvitation({
      organisationId: req.params.organisationId,
      assessmentId: req.params.assessmentId,
      userId: req.user.id,
      candidateEmail: req.body.candidateEmail,
    });

    return res.status(201).json({
      success: true,
      message: 'Candidate invitation sent successfully',
      data: invitation,
    });
  } catch (error) {
    next(error);
  }
};

export const getAssessmentInvitationsController = async (req,res,next) => {
  try {
    const invitations = await getAssessmentInvitations({
      organisationId: req.params.organisationId,
      assessmentId: req.params.assessmentId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      count: invitations.length,
      data: invitations,
    });
  } catch (error) {
    next(error);
  }
};

export const getCandidateAssessmentInvitationsController = async (req,res,next) => {
  try {
    const invitations = await getCandidateAssessmentInvitations(req.user.id);

    return res.status(200).json({
      success: true,
      count: invitations.length,
      data: invitations,
    });
  } catch (error) {
    next(error);
  }
};
