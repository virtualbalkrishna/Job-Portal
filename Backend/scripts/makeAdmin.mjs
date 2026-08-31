import mongoose from "mongoose";

const MONGO_URI = "mongodb://balkrishnathami739_db_user:0xgddMxiOgJzm0M2@ac-enrutea-shard-00-00.jm1xewl.mongodb.net:27017,ac-enrutea-shard-00-01.jm1xewl.mongodb.net:27017,ac-enrutea-shard-00-02.jm1xewl.mongodb.net:27017/jobportal?ssl=true&authSource=admin&retryWrites=true&w=majority";

const ADMIN_EMAIL = "padamchaudhari123@gmail.com";

const userSchema = new mongoose.Schema({
    fullname: String,
    email: String,
    password: String,
    phoneNumber: String,
    role: { type: String, enum: ["student", "recruiter", "admin"], default: "student" },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "approved" },
    profile: Object,
    savedJobs: Array,
}, { timestamps: true });

const User = mongoose.model("User", userSchema);

async function makeAdmin() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected to MongoDB");

        const user = await User.findOne({ email: ADMIN_EMAIL });

        if (!user) {
            console.log("No user found with email:", ADMIN_EMAIL);
            process.exit(1);
        }

        user.role = "admin";
        user.status = "approved";
        await user.save();

        console.log(`SUCCESS! "${user.fullname}" (${user.email}) is now an Admin.`);
        console.log(`   Role: ${user.role}, Status: ${user.status}`);
    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB");
        process.exit(0);
    }
}

makeAdmin();
