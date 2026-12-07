import {createOrganisation, getMyOrganisations} from '../services/index.js';


export const createOrganisationController = async (req, res, next) => {
  try {
    const organisation = await createOrganisation({
      userId: req.user.id,
      name: req.body.name,
      description: req.body.description,
      website: req.body.website,
      email: req.body.email,
    });

    return res.status(201).json({
      success: true,
      message: 'Organisation created successfully',
      data: organisation,
    });

  } catch (error) {
    next(error);
  }
};

export const getMyOrganisationsController = async (req, res, next) => {
  try {
    const organisations = await getMyOrganisations(req.user.id);

    return res.status(200).json({
      success: true,
      message: 'Organisations retrieved successfully',
      data: organisations,
    });
  } catch (error) {
    next(error);
  }
};
