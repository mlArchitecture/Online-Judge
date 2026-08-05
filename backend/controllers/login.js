import User from "../models/user.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const loginController = async (req, res) => {
  const { Email, password } = req.body;

  if (!Email || !password) {
    return res.status(400).json({ message: "Email and Password are required" });
  }

  try {
    const user = await User.findOne({ email: Email }).select("+password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user._id, Email: user.email },
      process.env.SECRET_KEY,
      { expiresIn: "7d", algorithm: "HS256" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: true, // true only over HTTPS
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    const userData = {
      _id: user._id,
      email: user.email,
      mobile: user.mobile,
      name: user.name,
      coins: user.coins,
      submissions: user.submissions,
    };

    return res.status(200).json({ message: "Welcome to Cobra Coder", userData });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export default loginController;