import mongoose from "mongoose";

const tokenTransactionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    planName: {
        type: String,
        required: true // 'Silver', 'Gold', 'Diamond', 'Job Application', 'AI Resume Analysis', 'Resume Builder'
    },
    tokens: {
        type: Number,
        required: true // e.g. 100, 600, 2000 for purchase; or 5, 7, 10 for consume
    },
    amount: {
        type: Number,
        default: 0 // Price in NPR
    },
    paymentMethod: {
        type: String,
        required: true // 'eSewa', 'Khalti', 'Cash Payment', 'Deduction'
    },
    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
    },
    transactionId: {
        type: String,
        default: "" // Reference number or slip ID
    },
    proofUrl: {
        type: String,
        default: "" // Cloudinary URL of the payment proof screenshot or PDF
    },
    type: {
        type: String,
        enum: ["purchase", "consume"],
        required: true
    },
    description: {
        type: String,
        default: "" // Summary e.g., "Applied for Software Engineer role"
    }
}, { timestamps: true });

export const TokenTransaction = mongoose.model("TokenTransaction", tokenTransactionSchema);
