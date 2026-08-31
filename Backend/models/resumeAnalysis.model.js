import mongoose from "mongoose";

const resumeAnalysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    resumeUrl: {
      type: String,
      required: true,
    },
    resumeOriginalName: {
      type: String,
    },
    extractedText: {
      type: String,
    },
    fullName: {
      type: String,
      default: "",
    },
    summary: {
      type: String,
    },
    atsScore: {
      type: Number,
      default: 0,
    },
    atsBreakdown: {
      formatting: { type: Number, default: 0 },
      keywordOptimization: { type: Number, default: 0 },
      skills: { type: Number, default: 0 },
      experience: { type: Number, default: 0 },
      education: { type: Number, default: 0 },
      projects: { type: Number, default: 0 },
    },
    careerLevel: {
      type: String,
    },
    experience: {
      years: { type: String },
      rating: { type: String },
    },
    skills: {
      programmingLanguages: [String],
      frameworks: [String],
      libraries: [String],
      databases: [String],
      tools: [String],
      cloud: [String],
      softSkills: [String],
    },
    missingSkills: [String],
    strengths: [String],
    weaknesses: [String],
    education: [String],
    certifications: [String],
    projects: [String],
    recommendations: [String],
    recommendedJobs: [
      {
        jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job" },
        title: String,
        company: String,
        companyLogo: String,
        location: String,
        salary: String,
        matchPercentage: Number,
        missingSkills: [String],
        reasons: [String],
        jobType: String,
      },
    ],
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

const ResumeAnalysis = mongoose.model("ResumeAnalysis", resumeAnalysisSchema);

export default ResumeAnalysis;
