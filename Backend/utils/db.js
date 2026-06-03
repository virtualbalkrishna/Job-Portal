import mongoose from "mongoose";
import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");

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

// use for another place
export default connectDB;