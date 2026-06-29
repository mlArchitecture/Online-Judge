import express from "express";
import User from "../models/user.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const verifyOtpController = async (req, res) => {
  const { Email, otp } = req.body;

  try {
    const user = await User.findOne({ email: Email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    setTimeout(() => {
      user.otp = null;
      user.save();
    }, 60000 * 5);

    if (user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }
    
    const token = jwt.sign(
      { userId: user._id, Email: user.email, otp: user.otp },
      process.env.SECRET_KEY,
      { expiresIn: "7d", algorithm: "HS256" },
    );

    res.cookie(
        "token",token,{
            httpOnly:true,
            secure: false,
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        }
    );
    

    
    
    user.otp = null;
    await user.save();

    res.status(200).json({ message: "OTP verified successfully", userData: { name: user.name, email: user.email } });
  } catch (error) {
    console.error("Error occurred while verifying OTP:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export default verifyOtpController;
