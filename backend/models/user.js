import mongoose from "mongoose";
import bcrypt from "bcrypt";
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  mobile: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false,
  },
  otp: {
    type: String,
  },
  coins: {
    type: Number,
    default: 0,
  },
  submissions: {
  type: [String],
  default: [],
},
  easy: {
    type: Number,
    default: 0,
  },
  medium: {
    type: Number,
    default: 0,
  },
  hard: {
    type: Number,
    default: 0,
  },
  CodeforceHandle: { type: String },
});
userSchema.virtual("numSubmissions").get(function () {
  return this.submissions.size;
});
userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    console.log("Password hashed successfully");
  } catch (error) {
    console.log(error);
  }
});

delete mongoose.models.User;
const User = mongoose.model("User", userSchema);

export default User;
