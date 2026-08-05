import express from "express";
import User from '../models/user.js';
import loginController from "../controllers/login.js";
import registerController from "../controllers/register.js";
import verifyOtpController from "../controllers/verifyOtp.js";
import {meController,submissionsController} from "../controllers/meController.js";
import leaderboardController from '../controllers/leaderboard.js';
import authMiddleware from "../middleware/authmiddleware.js";
const router = express.Router();

router.post("/login",authMiddleware, loginController);
router.post("/register",registerController);
router.post("/verify-otp", authMiddleware, verifyOtpController);
router.get("/me",authMiddleware,meController);
router.get("/submissions", authMiddleware, submissionsController);
router.get("/leaderboard", authMiddleware, leaderboardController);

export default router;