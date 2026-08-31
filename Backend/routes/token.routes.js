import express from "express";
import isAuthenticated from "../middleware/isAuthenticated.js";
import { singleUpload } from "../middleware/multer.js";
import {
    getTokenStatus,
    consumeTokens,
    buyTokens,
    getTransactionHistory,
    getPendingRequests,
    approveRequest,
    rejectRequest,
    getRevenueStats
} from "../controllers/token.controller.js";

const router = express.Router();

router.get("/status", isAuthenticated, getTokenStatus);
router.post("/consume", isAuthenticated, consumeTokens);
router.post("/buy", isAuthenticated, singleUpload, buyTokens); // singleUpload for optional payment proof file
router.get("/history", isAuthenticated, getTransactionHistory);

// Recruiter/Admin routes
router.get("/admin/requests", isAuthenticated, getPendingRequests);
router.put("/admin/requests/:id/approve", isAuthenticated, approveRequest);
router.put("/admin/requests/:id/reject", isAuthenticated, rejectRequest);
router.get("/admin/revenue", isAuthenticated, getRevenueStats);

export default router;

