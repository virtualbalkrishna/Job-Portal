import mongoose from "mongoose";
import dns from "node:dns";

// Prefer IPv4 for DNS resolution to avoid issues with some MongoDB instances (like localhost resolving to IPv6)
dns.setDefaultResultOrder("ipv4first");

// Function to establish a connection to the MongoDB database
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB");
        return true;
    } catch (error){
        console.log("Error connecting to MongoDB", error.message);
        return false;
    }
}

// Export to be used in the main index.js server file
export default connectDB;