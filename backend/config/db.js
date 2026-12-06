
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Check MongoDB connection string
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env file");
    }

    // Connect to MongoDB Atlas
    const connection = await mongoose.connect(
      process.env.MONGO_URI
    );

    console.log(
      `MongoDB Connected: ${connection.connection.host}`
    );

  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);

    throw error;
  }
};

module.exports = connectDB;
