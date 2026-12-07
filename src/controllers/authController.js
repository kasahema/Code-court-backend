
import { createUser,registerOrganisationAdmin, loginUser } from '../services/index.js';

export const registerUser = async (req, res, next) => {

  try {
    const user = await createUser(req.body);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (err) {
    console.log(err);

    next(err);
  }
};

export const registerOrganisationAdminController = async (req, res, next) => {
  try {
    const user = await registerOrganisationAdmin(req.body);

    return res.status(201).json({
      success: true,
      message: 'Organisation admin registered successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const result = await loginUser(req.body);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
