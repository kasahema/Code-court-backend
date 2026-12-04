import { Router } from "express";
import { registerUser, login } from "../controllers/index.js";
import validateMiddleware from "../middleware/validationMiddleware.js";
import {registerSchema} from "../validators/authValidator.js";
import { authenticateUser } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = Router();

router.post("/register",
    validateMiddleware(registerSchema), 
    registerUser,
);

router.post("/login", login);

router.get("/profile", authenticateUser, (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Authenticated successfully",
        user: req.user
    });
});

export default router;