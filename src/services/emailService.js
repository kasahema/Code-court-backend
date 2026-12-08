
import transporter from '../connection/email.js';
import { config } from '../../config/config.js';

export const sendOrganisationInvitationEmail = async ({
  email,
  organisationName,
  inviterName,
  role,
  invitationToken,
}) => {
  const invitationLink =
    `${config.clientUrl}/accept-invitation?token=${invitationToken}`;

  const mailOptions = {
    from: config.smtp.user,
    to: email,
    subject: `Invitation to join ${organisationName} on CodeCourt`,
    text: `
Hello,

${inviterName} has invited you to join ${organisationName} on CodeCourt.

Your assigned role: ${role}

To accept the invitation, open the following link:

${invitationLink}

This invitation expires in 7 days.

If you weren't expecting this invitation, you can ignore this email.

Regards,
The CodeCourt Team`,
  };

  return await transporter.sendMail(mailOptions);
};

export const sendAssessmentInvitationEmail = async ({
  assessmentId,
  email,
  assessment,
  organisationId,
}) => {
  const invitationLink =`${config.client_url}/assessments/${assessmentId}`;

  const mailOptions = ({
    from:config.smtp.user,
    to: email,
    subject: `Invitation: ${assessment.title}`,
    text: [
      `You have been invited to the assessment: ${assessment.title}.`,
      '',
      `Organisation: ${organisationId}`,
      '',
      'Log in or register using this email address to access the assessment.',
      '',
      `Assessment link: ${invitationLink}`,
    ].join('\n'),
  });

  return await transporter.sendMail(mailOptions);
};
