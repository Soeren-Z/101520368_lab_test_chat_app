const mongoose = require('mongoose');
const dotenv = require('dotenv');

const dbConnection = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI)
            .then(() => console.log("MongoDB connected successfully"))
            .catch((err) => console.log("MongoDB connection failed", err));
        console.log("MongoDB Connected.");
    } catch (e) {
        console.log("MongoDB connection failed" + e);
        process.exit(1);
    }
}

module.exports = dbConnection;