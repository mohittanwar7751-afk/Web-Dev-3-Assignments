
const { MongoClient } = require("mongodb");

const client = new MongoClient(process.env.MONGO_URI);

let db;

async function connectDB() {
    try {
        await client.connect();

        db = client.db("secure_connect_db");

        console.log("MongoDB connected successfully!");

        return db;
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
}

function getDB() {
    if (!db) {
        throw new Error("Database not connected");
    }

    return db;
}

module.exports = { connectDB, getDB };
