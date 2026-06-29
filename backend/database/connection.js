import dotenv from "dotenv";
import mongoose from "mongoose";

const url = process.env.MONGO_URL;
dotenv.config();

const uri = process.env.MONGO_URL;

async function MongoDBconn() {
  try {
    await mongoose.connect(uri);

    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } catch (error) {
    console.log("Error connecting to MongoDB:", error);
  }
}

export default MongoDBconn;
