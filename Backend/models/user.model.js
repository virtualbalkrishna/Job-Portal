import mongoose from "mongoose";

// Define the schema for a user in the system (can be a student/job seeker or a recruiter)
const userSchema = new mongoose.Schema({
    // Full name of the user
    fullname: {
        type: String,
        required: true,
    },
    // Unique email address used for login
    email: {
        type: String,
        required: true,
        unique: true,
    },
    // Hashed password for secure authentication
    password: {
        type: String,
        required: true,
    },
    // Unique phone number for the user
    phoneNumber: {
        type: String,
        required: true,
        unique: true,
    },
    // Role determines permissions (student looking for jobs vs. recruiter posting jobs)
    role: {
        type: String,
        enum: ["student", "recruiter", "admin"],
        default: "student",
        required: true,
    },
    // Status used for verifying recruiters
    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "approved",
    },
    // Embedded profile object containing additional optional user details
    profile: {
        bio: {
            type: String
        },
        // Array of skills the user possesses
        skills: [{
            type: String
        }],
        // URL to the user's resume file (for viewing)
        resume: {
            type: String 
        },
        // Cloudinary attachment URL that forces a file download
        resumeDownloadUrl: {
            type: String 
        },
        // Original filename of the uploaded resume
        resumeOriginalName: {
            type: String 
        },
        // For recruiters: references the Company they belong to
        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
        },
        // URL to the user's profile photo
        profilePhoto: {
            type: String, 
            default: "",
        },
        // Optional face scan reference string for biometric unlock authentication
        faceScan: {
            type: String,
            default: ""
        },
        // Client-safe flag (faceScan base64 is not sent to the browser)
        hasFaceScan: {
            type: Boolean,
            default: false
        },
        faceLockEnabled: {
            type: Boolean,
            default: false
        },
    },
    // Array of Job IDs that the user has saved to view later
    savedJobs: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            default: [],
        },
    ],
    // ── Email Verification ──────────────────────────────────────────────────
    // Whether the user has verified their email address
    emailVerified: {
        type: Boolean,
        default: undefined, // undefined = old user (bypass check); false = new unverified; true = verified
    },
    // Hashed 6-digit OTP for email verification
    emailOTP: {
        type: String,
        default: null,
    },
    // When the current OTP expires
    otpExpires: {
        type: Date,
        default: null,
    },
    // Number of incorrect OTP attempts for the current OTP
    otpAttempts: {
        type: Number,
        default: 0,
    },
    // Timestamp of the last time an OTP was requested (for resend rate-limiting)
    lastOTPRequest: {
        type: Date,
        default: null,
    },

    // ── Login Security ──────────────────────────────────────────────────────
    // Consecutive failed login attempts counter
    loginAttempts: {
        type: Number,
        default: 0,
    },
    // Account locked until this timestamp after too many failed logins
    lockUntil: {
        type: Date,
        default: null,
    },
    // Last successful login timestamp (for "login history" display)
    lastLoginAt: {
        type: Date,
        default: null,
    },

    // ── Password Reset ──────────────────────────────────────────────────────
    // Hashed OTP used for forgot-password flow
    resetOTP: {
        type: String,
        default: null,
    },
    // Expiry of the reset OTP
    resetOTPExpires: {
        type: Date,
        default: null,
    },
    // Premium Token fields
    tokens: {
        type: Number,
        default: 0,
    },
    freeUsageCount: {
        type: Number,
        default: 0,
    },
}, { 
    // Automatically adds 'createdAt' and 'updatedAt' timestamps
    timestamps: true 
});

// Create and export the User model
export const User = mongoose.model("User", userSchema);
