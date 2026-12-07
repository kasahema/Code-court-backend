import { User } from './user.js';
import { Organisation } from './organisation.js';
import { OrganisationMember } from './organisationMember.js';
import { OrganisationInvitation } from './organisationInvitation.js';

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


export {
  User,
  Organisation,
  OrganisationMember,
  OrganisationInvitation,
};
