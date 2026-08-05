
import express from 'express';
import cors from 'cors' 
import MongoDBconn from './database/connection.js'
import router from './Routers/userRoutes.js'
import cookieParser from 'cookie-parser';
import problemRouter from './Routers/problemRouter.js';
import aiRouter from './Routers/aiRouter.js';
import authMiddleware from './middleware/authmiddleware.js';
const app=express(); // Now app is an object

app.use(express.json()); // middle ware to read JSON
app.use(cookieParser());// middle ware for cookies
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));

MongoDBconn();

app.get('/',(req,res)=>{
    res.status(200).json({ message: "Hello, World! Running on port 5000" });
});

app.use('/problem',authMiddleware, problemRouter);
app.use('/userAuth',authMiddleware, router);
app.use('/aiReview', authMiddleware, aiRouter);
app.use('/users', authMiddleware, router);

app.listen(5000,"0.0.0.0", () => {
  console.log("Server is running on port 5000");
});