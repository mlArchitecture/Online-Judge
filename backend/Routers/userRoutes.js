import express from "express";
import User from '../models/user.js';
import loginController from "../controllers/login.js";
import registerController from "../controllers/register.js";
import verifyOtpController from "../controllers/verifyOtp.js";
import {meController,submissionsController} from "../controllers/meController.js";
import leaderboardController from '../controllers/leaderboard.js';
const router = express.Router();

router.post("/login", loginController);
router.post("/register", registerController);
router.post("/verify-otp", verifyOtpController);
router.get("/me",meController);
router.get("/submissions", submissionsController);
router.get("/leaderboard", leaderboardController);

export default router;