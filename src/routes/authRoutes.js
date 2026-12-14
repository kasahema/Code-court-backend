import { Router } from 'express';
import { registerUser,registerOrganisationAdminController, login } from '../controllers/index.js';
import validateMiddleware from '../middleware/validationMiddleware.js';
import {registerSchema} from '../validators/authValidator.js';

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

export default router;
