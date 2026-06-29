import jwt from 'jsonwebtoken';
import dotenv from 'dotenv'
import User from '../models/user.js'
dotenv.config();

export default EditProfile=(req,res)=>{
   const { name, mobile, cfHandle } = req.body;
   const token=req.cookies.token;
   const decode=jwt.verify(token, process.env.SECRET_KEY);
   const user = User.findById(decode.UserId);

   if(!user) {
     return res.status(404).json({ message: "User not found" });
   }
   if(name) user.name = name;
   if(mobile) user.mobile = mobile;
   if(cfHandle) user.CodeforceHandle = cfHandle;

   await user.save();
   return res.status(200).json({ message: "✅ Profile updated successfully!" });
}