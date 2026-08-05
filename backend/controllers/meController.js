import User from "../models/user.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
const meController = async (req, res) => {
  try {
    console.log("cookies:", req.cookies);
    const token = req.cookies?.token;
    console.log("token:", token);
    const decode = jwt.verify(token, process.env.SECRET_KEY);
    const user = await User.findById(decode.userId);
    res.json({ userData: user });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};
const submissionsController = async (req, res) => {
  try {
    const token = req.cookies.token;
    console.log(token);
    const decode = jwt.verify(token, process.env.SECRET_KEY);
    const user = await User.findById(decode.userId);
    res.json({ submissions: user.submissions || [] });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

export { meController, submissionsController };
