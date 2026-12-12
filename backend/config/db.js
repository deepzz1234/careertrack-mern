const mongoose = require("mongoose");

const connectDB = async () => {
    if (!process.env.MONGODB_URI) {
        throw new Error("Database connection failed: missing configuration");
    }

    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000,
            socketTimeoutMS: 45000,
        });

        console.log("Connected to MongoDB Atlas");

    } catch (error) {
    console.error("MongoDB connection failed");
    console.error("Error type:", error.name);
    console.error("Error code:", error.code);
    throw error;
}
};

module.exports = connectDB;