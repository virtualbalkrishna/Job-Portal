import mongoose from "mongoose";

// Define the schema for a job application in the database
const applicationSchema = new mongoose.Schema({
    // Links this application to a specific Job posted in the system
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job", // References the 'Job' model collection
        required: true,
    },
    // Links this application to the User (job seeker) who applied for the job
    applicant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // References the 'User' model collection
        required: true,
    },
    // Tracks the current state of the job application
    status: {
        type: String,
        enum: ["pending", "accepted", "rejected"], // Only these 3 specific values are allowed
        default: "pending", // All new applications start as 'pending' by default
        required: true,
    },
    // AI-powered analysis of how well the applicant matches the job requirements
    aiAnalysis: {
        matchScore: { type: Number, default: 0 },          // Overall match percentage (0-100)
        recommendation: {                                   // AI recommendation to recruiter
            type: String,
            enum: ["select", "review", "reject"],
            default: "review",
        },
        recommendationReason: { type: String, default: "" }, // Brief explanation for the recommendation
        skillMatch: { type: Number, default: 0 },            // Skills match score (0-100)
        experienceMatch: { type: Number, default: 0 },       // Experience match score (0-100)
        educationMatch: { type: Number, default: 0 },        // Education match score (0-100)
        matchedSkills: [{ type: String }],                    // Skills the candidate has that match
        missingSkills: [{ type: String }],                    // Required skills the candidate lacks
        analyzedAt: { type: Date, default: null },            // When the analysis was performed
    },
}, { 
    // Automatically adds 'createdAt' and 'updatedAt' timestamp fields to track when it was created/modified
    timestamps: true 
});

// Create and export the Application model to be used in controllers to query the database
export const Application = mongoose.model("Application", applicationSchema);