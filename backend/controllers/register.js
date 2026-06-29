import User from "../models/user.js";
import generateOtp from "../utils/otpGen.js";
import sendMail from "../utils/mailer.js";

const registerController = async (req, res) => {

  try {

    const { Email, mobile, name, password } = req.body;

 
    if (!Email || !name || !mobile || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    const existingUser = await User.findOne({ email: Email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists"
      });
    }
  


    const otp = generateOtp();

    console.log("Otp sending");
    await sendMail(Email, otp);
    console.log("Otp sent");
  
    const user = await User.create({
      email: Email,
      mobile,
      name,
      password,
      otp
    });

    return res.status(201).json({
      success: true,
      message: "OTP sent successfully",
      
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error"
    });
  }
};

export default registerController;