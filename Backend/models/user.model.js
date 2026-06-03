import { timeStamp } from "console";
import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
    fullname: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    phoneNumber: {
        type: String,
        required: true,
        unique: true,
    },
    role: {
        type: String,
        enum: ["student", "recruiter"],
        default: "student",
        required: true,
    },
    profile: {
        bio: {
            type: String
        },
        skills: [{
            type: String
        }],
        resume: {
            type: String // URL to resume file (for viewing)
        },
        resumeDownloadUrl: {
            type: String // Cloudinary fl_attachment URL (forces download)
        },
        resumeOriginalName: {
            type: String // Original name of resume file
        },
        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
        },
        profilePhoto: {
            type: String, //URLto profile photo file
            default: "",
        },
    },
    savedJobs: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            default: [],
        },
    ],
}, { timestamps: true });
export const User = mongoose.model("User", userSchema);

