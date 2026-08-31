import mongoose from "mongoose";

// Define the schema for a job posting
const jobSchema = new mongoose.Schema(
    {
        // Title of the job (e.g., "Software Engineer")
        title: {
            type: String,
            required: true,
        },
        // Detailed description of the job responsibilities and details
        description: {
            type: String,
            required: true,
        },
        // Location where the job is based
        location: {
            type: String,
            required: true,
        },
        // Salary range or specific amount for the job
        salary: {
            type: String,
            required: true,
        },
        // Type of employment (e.g., "Full-time", "Part-time")
        jobType: {
            type: String,
            required: true,
        },
        // Required years of experience
        experience: {
            type: Number,
            required: true,
        },
        // List of specific requirements/skills needed for the job
        requirements: [{
            type: String,
            required: true,
        }],
        // Links the job to the Company offering it
        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
        },
        // Number of available positions
        position: {
            type: String,
            required: true,
        },
        // Links the job to the User (recruiter) who created the posting
        created_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        // Array of Application IDs referencing all users who applied to this job
        applications: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Application",
            }
        ],
    },
    // Automatically adds 'createdAt' and 'updatedAt' timestamps
    { timestamps: true }
);

// Create and export the Job model
export const Job = mongoose.model("Job", jobSchema);