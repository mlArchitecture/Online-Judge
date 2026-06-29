import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendMail = async (email, otp) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,

      to: email,

      subject: "Your OTP Code",

      html: `
                <h2>Your OTP is:</h2>
                <h1>${otp}</h1>
                <p>Valid for 5 minutes.</p>
            `,
    });

    console.log("Mail Sent:", info.response);
  } catch (error) {
    console.log(error);
  }
};

export default sendMail;
