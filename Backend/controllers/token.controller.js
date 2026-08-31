import { User } from "../models/user.model.js";
import { TokenTransaction } from "../models/tokenTransaction.model.js";
import cloudinary from "../utils/cloud.js";
import getDataUri from "../utils/datauri.js";
import { sendTokenPurchaseEmail } from "../services/email.service.js";

// Get user token status (tokens & free usage count)
export const getTokenStatus = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }
        return res.status(200).json({
            success: true,
            tokens: user.tokens ?? 0,
            freeUsageCount: user.freeUsageCount ?? 0
        });
    } catch (error) {
        console.error("getTokenStatus error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// Deduct tokens (used by client-side Resume Builder downloads)
export const consumeTokens = async (req, res) => {
    try {
        const userId = req.user._id;
        const { actionType } = req.body;

        if (actionType !== "resumeBuilder") {
            return res.status(400).json({ message: "Invalid action type", success: false });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        // Bypassing for recruiters/admins
        if (user.role !== "student") {
            return res.status(200).json({
                message: "Bypassed token deduction for recruiters/admins",
                user: {
                    _id: user._id,
                    fullname: user.fullname,
                    email: user.email,
                    phoneNumber: user.phoneNumber,
                    role: user.role,
                    status: user.status,
                    profile: user.profile,
                    savedJobs: user.savedJobs || [],
                    tokens: user.tokens ?? 0,
                    freeUsageCount: user.freeUsageCount ?? 0
                },
                success: true
            });
        }

        // Check free tier
        if (user.freeUsageCount < 3) {
            user.freeUsageCount += 1;
            await user.save();

            const userData = {
                _id: user._id,
                fullname: user.fullname,
                email: user.email,
                phoneNumber: user.phoneNumber,
                role: user.role,
                status: user.status,
                profile: user.profile,
                savedJobs: user.savedJobs || [],
                tokens: user.tokens ?? 0,
                freeUsageCount: user.freeUsageCount ?? 0
            };

            return res.status(200).json({
                message: `Free action used successfully. Remaining free trials: ${3 - user.freeUsageCount}`,
                user: userData,
                success: true
            });
        }

        const cost = 7;
        if (user.tokens < cost) {
            return res.status(400).json({
                message: `Insufficient tokens. You need ${cost} tokens to download a resume, but you have ${user.tokens}.`,
                success: false,
                requiresTokens: true
            });
        }

        user.tokens -= cost;
        await user.save();

        // Create transaction history entry
        await TokenTransaction.create({
            userId,
            planName: "Resume Builder",
            tokens: cost,
            paymentMethod: "Deduction",
            status: "approved",
            type: "consume",
            description: "Downloaded resume builder DOCX"
        });

        const userData = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            status: user.status,
            profile: user.profile,
            savedJobs: user.savedJobs || [],
            tokens: user.tokens ?? 0,
            freeUsageCount: user.freeUsageCount ?? 0
        };

        return res.status(200).json({
            message: `Deducted ${cost} tokens successfully. Remaining tokens: ${user.tokens}`,
            user: userData,
            success: true
        });
    } catch (error) {
        console.error("consumeTokens error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// Purchase tokens plan
export const buyTokens = async (req, res) => {
    try {
        const userId = req.user._id;
        const { planName, paymentMethod, transactionId, amount, tokens } = req.body;

        if (!planName || !paymentMethod || !amount || !tokens) {
            return res.status(400).json({ message: "Missing required fields", success: false });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        const isMockedDigitalWallet = paymentMethod === "eSewa" || paymentMethod === "Khalti";
        const isCashPayment = paymentMethod === "Cash Payment";
        const transactionStatus = isMockedDigitalWallet ? "approved" : "pending";

        // Handle payment proof file upload for Cash payments
        let proofUrl = "";
        if (isCashPayment && req.file) {
            try {
                const fileUri = getDataUri(req.file);
                const cloudResponse = await cloudinary.uploader.upload(fileUri.content, {
                    folder: "payment_proofs",
                    resource_type: "auto" // handles both images and PDFs
                });
                proofUrl = cloudResponse.secure_url;
            } catch (uploadErr) {
                console.error("Proof upload error:", uploadErr);
                return res.status(500).json({ message: "Failed to upload payment proof. Please try again.", success: false });
            }
        }

        const transaction = await TokenTransaction.create({
            userId,
            planName,
            tokens: Number(tokens),
            amount: Number(amount),
            paymentMethod,
            status: transactionStatus,
            transactionId: transactionId || `TXN-${Date.now()}`,
            proofUrl,
            type: "purchase",
            description: `Purchased ${planName} Plan (${tokens} Tokens)`
        });

        if (isMockedDigitalWallet) {
            user.tokens = (user.tokens || 0) + Number(tokens);
            await user.save();
        }

        await sendTokenPurchaseEmail(user.email, user.fullname, {
            planName,
            amount,
            tokens,
            paymentMethod,
            transactionId: transaction.transactionId,
            status: transaction.status,
            proofUrl
        });

        const userData = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            status: user.status,
            profile: user.profile,
            savedJobs: user.savedJobs || [],
            tokens: user.tokens ?? 0,
            freeUsageCount: user.freeUsageCount ?? 0
        };

        return res.status(200).json({
            message: isMockedDigitalWallet 
                ? `Successfully purchased ${tokens} tokens via ${paymentMethod}!`
                : "Cash Payment request submitted! Your proof has been received. A recruiter will verify and approve it shortly.",
            transaction,
            user: userData,
            success: true
        });
    } catch (error) {
        console.error("buyTokens error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// Get current user transaction history
export const getTransactionHistory = async (req, res) => {
    try {
        const userId = req.user._id;
        const transactions = await TokenTransaction.find({ userId }).sort({ createdAt: -1 });
        return res.status(200).json({
            transactions,
            success: true
        });
    } catch (error) {
        console.error("getTransactionHistory error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// Admin and Recruiters: Get all purchase requests
export const getPendingRequests = async (req, res) => {
    try {
        // Populating the user details
        const requests = await TokenTransaction.find({ type: "purchase" })
            .populate("userId", "fullname email phoneNumber")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            requests,
            success: true
        });
    } catch (error) {
        console.error("getPendingRequests error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// Admin/Recruiter: Approve pending manual/cash request
export const approveRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const transaction = await TokenTransaction.findById(id);

        if (!transaction) {
            return res.status(404).json({ message: "Transaction not found", success: false });
        }

        if (transaction.status !== "pending") {
            return res.status(400).json({ message: `Transaction is already ${transaction.status}`, success: false });
        }

        transaction.status = "approved";
        await transaction.save();

        const user = await User.findById(transaction.userId);
        if (user) {
            user.tokens = (user.tokens || 0) + transaction.tokens;
            await user.save();
        }

        return res.status(200).json({
            message: "Transaction approved and tokens credited successfully!",
            success: true
        });
    } catch (error) {
        console.error("approveRequest error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// Admin/Recruiter: Reject pending request
export const rejectRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const transaction = await TokenTransaction.findById(id);

        if (!transaction) {
            return res.status(404).json({ message: "Transaction not found", success: false });
        }

        if (transaction.status !== "pending") {
            return res.status(400).json({ message: `Transaction is already ${transaction.status}`, success: false });
        }

        transaction.status = "rejected";
        await transaction.save();

        return res.status(200).json({
            message: "Transaction request rejected.",
            success: true
        });
    } catch (error) {
        console.error("rejectRequest error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// Admin: Revenue analytics — all approved purchases + summary stats
export const getRevenueStats = async (req, res) => {
    try {
        // All approved purchase transactions with buyer info
        const approved = await TokenTransaction.find({ type: "purchase", status: "approved" })
            .populate("userId", "fullname email phoneNumber role")
            .sort({ createdAt: -1 });

        // Pending purchase transactions
        const pending = await TokenTransaction.find({ type: "purchase", status: "pending" })
            .populate("userId", "fullname email phoneNumber role")
            .sort({ createdAt: -1 });

        // Summary computations
        const totalRevenue = approved.reduce((sum, t) => sum + (t.amount || 0), 0);
        const totalTokensSold = approved.reduce((sum, t) => sum + (t.tokens || 0), 0);
        const pendingRevenue = pending.reduce((sum, t) => sum + (t.amount || 0), 0);

        // Revenue by plan
        const byPlan = {};
        approved.forEach(t => {
            if (!byPlan[t.planName]) byPlan[t.planName] = { revenue: 0, tokens: 0, count: 0 };
            byPlan[t.planName].revenue += t.amount || 0;
            byPlan[t.planName].tokens += t.tokens || 0;
            byPlan[t.planName].count += 1;
        });

        // Revenue by payment method
        const byMethod = {};
        approved.forEach(t => {
            if (!byMethod[t.paymentMethod]) byMethod[t.paymentMethod] = { revenue: 0, count: 0 };
            byMethod[t.paymentMethod].revenue += t.amount || 0;
            byMethod[t.paymentMethod].count += 1;
        });

        // Revenue by user role
        const byRole = {};
        approved.forEach(t => {
            const role = t.userId?.role || "unknown";
            if (!byRole[role]) byRole[role] = { revenue: 0, tokens: 0, count: 0 };
            byRole[role].revenue += t.amount || 0;
            byRole[role].tokens += t.tokens || 0;
            byRole[role].count += 1;
        });

        return res.status(200).json({
            success: true,
            summary: {
                totalRevenue,
                totalTokensSold,
                totalTransactions: approved.length,
                pendingRevenue,
                pendingTransactions: pending.length
            },
            byPlan,
            byMethod,
            byRole,
            transactions: approved,
            pendingTransactions: pending
        });
    } catch (error) {
        console.error("getRevenueStats error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};
