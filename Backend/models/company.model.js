import mongoose from "mongoose";

// Define the schema for a company in the system
const companySchema = new mongoose.Schema({
    // Name of the company
    name: {
        type: String,
        required: true,
    },
    // Brief description about the company
    description: {
        type: String,
    },
    // Company's official website URL
    website: {
        type: String,
    },
    // Physical location or headquarters of the company
    location: {
        type: String,
    },
    // Map URL for the company location
    mapUrl: {
        type: String,
    },
    // URL to the company's logo image
    logo: {
        type: String,
    },
    // Links this company to the User (recruiter) who created it
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
}, {
    // Automatically adds 'createdAt' and 'updatedAt' timestamps
    timestamps: true,
});

// Create and export the Company model
export const Company = mongoose.model("Company", companySchema);
