import mongoose from "mongoose";

const savedExternalProfilesSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    linkedin: { type: String, default: "" },
    github: { type: String, default: "" },
    portfolio: { type: String, default: "" }
}, { timestamps: true });

export const SavedExternalProfiles = mongoose.model("SavedExternalProfiles", savedExternalProfilesSchema);
