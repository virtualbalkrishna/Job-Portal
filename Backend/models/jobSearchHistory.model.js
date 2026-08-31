import mongoose from "mongoose";

const jobResultSchema = new mongoose.Schema({
    title: String,
    company: String,
    location: String,
    jobType: String,
    source: String,
    url: String,
    aiMatchScore: Number,
    whyMatches: String
}, { _id: false });

const jobSearchHistorySchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    tokensSpent: { type: Number, required: true },
    searchQuery: { type: String },
    searchInputs: { type: Object },
    numResults: { type: Number, default: 0 },
    results: [jobResultSchema]
}, { timestamps: true });

export const JobSearchHistory = mongoose.model("JobSearchHistory", jobSearchHistorySchema);
