import { MongoClient, Db } from "mongodb";
import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

if (!process.env.MONGODB_URI) {
  throw new Error(
    "MONGODB_URI must be set. Did you forget to provision a database?",
  );
}

const dbName = process.env.MONGODB_DB_NAME;
if (!dbName) {
  throw new Error(
    "MONGODB_DB_NAME must be set. Specify the database name explicitly.",
  );
}

const client = new MongoClient(process.env.MONGODB_URI);
export const db = client.db(dbName);

// Connect to MongoDB
export async function connectToDatabase() {
  try {
    await client.connect();
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
    throw error;
  }
}

export async function closeDatabaseConnection() {
  await client.close();
  console.log("Disconnected from MongoDB");
}
