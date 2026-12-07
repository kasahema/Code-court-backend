import { Organisation, OrganisationMember, User } from "../models/index.js";

import AppError from "../utils/AppError.js";

export const getOrganisationMembers = async ({
  organisationId,
  requestingUserId,
}) => {
  if (!organisationId || !requestingUserId) {
    throw new AppError("Organisation ID is required", 400);
  }

  const requestingMembership = await OrganisationMember.findOne({
    where: {
      organisationId,
      userId: requestingUserId,
      status: "active",
    },
  });

  if (!requestingMembership) {
    throw new AppError(
      "You are not an active member of this organisation",
      403,
    );
  }

  const organisation = await Organisation.findOne({
    where: {
      id: organisationId,
      isActive: true,
    },
  });

  if (!organisation) {
    throw new AppError("Organisation not found or inactive", 404);
  }

  const members = await OrganisationMember.findAll({
    where: {
      organisationId,
      status: "active",
    },
    attributes: [
      "id",
      "userId",
      "organisationId",
      "role",
      "status",
      "createdAt",
    ],
    include: [
      {
        model: User,
        as: "user",
        attributes: ["id", "name", "email"],
      },
    ],
    order: [["createdAt", "ASC"]],
  });

  return members;
};

export const updateOrganisationMemberRole = async ({
  organisationId,
  membershipId,
  requestingUserId,
  newRole,
}) => {
  if (!organisationId || !membershipId || !requestingUserId || !newRole) {
    throw new AppError("All fields are required", 400);
  }

  const allowedRoles = [
    "org_admin",
    "question_author",
    "reviewer",
    "candidate",
  ];

  if (!allowedRoles.includes(newRole)) {
    throw new AppError("Invalid organisation role", 400);
  }

  return await Organisation.sequelize.transaction(async (transaction) => {
    const adminMembership = await OrganisationMember.findOne({
      where: {
        organisationId,
        userId: requestingUserId,
        role: "org_admin",
        status: "active",
      },
      transaction,
    });

    if (!adminMembership) {
      throw new AppError(
        "Only organisation administrators can change member roles",
        403,
      );
    }

    const targetMembership = await OrganisationMember.findOne({
      where: {
        id: membershipId,
        organisationId,
        status: "active",
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!targetMembership) {
      throw new AppError("Organisation member not found", 404);
    }

    if (
      targetMembership.userId === requestingUserId &&
      targetMembership.role === "org_admin" &&
      newRole !== "org_admin"
    ) {
      const adminCount = await OrganisationMember.count({
        where: {
          organisationId,
          role: "org_admin",
          status: "active",
        },
        transaction,
      });

      if (adminCount <= 1) {
        throw new AppError(
          "You cannot remove the last organisation administrator",
          400,
        );
      }
    }

    await targetMembership.update({ role: newRole }, { transaction });

    return {
      membershipId: targetMembership.id,
      userId: targetMembership.userId,
      organisationId: targetMembership.organisationId,
      role: targetMembership.role,
      status: targetMembership.status,
    };
  });
};


export const removeOrganisationMember = async ({
  organisationId,
  membershipId,
  requestingUserId
}) => {
  if (!organisationId || !membershipId || !requestingUserId) {
    throw new AppError("All fields are required", 400);
  }

  return await Organisation.sequelize.transaction(async (transaction) => {
    const adminMembership = await OrganisationMember.findOne({
      where: {
        organisationId,
        userId: requestingUserId,
        role: "org_admin",
        status: "active"
      },
      transaction
    });

    if (!adminMembership) {
      throw new AppError("Only organisation administrators can remove members",403);
    }

    const targetMembership = await OrganisationMember.findOne({
      where: {
        id: membershipId,
        organisationId,
        status: "active"
      },
      transaction,
      lock: transaction.LOCK.UPDATE
    });

    if (!targetMembership) {
      throw new AppError("Organisation member not found", 404);
    }

    // Protect the last organisation administrator
    if (targetMembership.role === "org_admin") {
      const adminCount = await OrganisationMember.count({
        where: {
          organisationId,
          role: "org_admin",
          status: "active"
        },
        transaction
      });

      if (adminCount <= 1) {
        throw new AppError("You cannot remove the last organisation administrator",400);
      }
    }

    await targetMembership.destroy({ transaction });

    return {
      membershipId: targetMembership.id,
      userId: targetMembership.userId,
      organisationId: targetMembership.organisationId,
      message: "Member removed successfully"
    };
  });
};
