import { Router } from 'express';
import { registerUser,registerOrganisationAdminController, login } from '../controllers/index.js';
import validateMiddleware from '../middleware/validationMiddleware.js';
import {registerSchema} from '../validators/authValidator.js';
import { authenticateUser } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register',
  validateMiddleware(registerSchema),
  registerUser,
);

router.post('/register-admin',
  validateMiddleware(registerSchema),
  registerOrganisationAdminController,
);

router.post('/login', login);

router.get('/profile', authenticateUser, (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Authenticated successfully',
    user: req.user,
  });
});

export default router;
