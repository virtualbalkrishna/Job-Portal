import express from "express";
import isAuthenticated from "../middleware/isAuthenticated.js";
import { singleUpload } from "../middleware/multer.js";
import {
  uploadResume,
  analyzeResume,
  getAnalysisResult,
  getUserAnalyses,
  deleteAnalysis,
  getRecommendedJobs,
} from "../controllers/resume.controller.js";

const router = express.Router();

router.post("/upload", isAuthenticated, singleUpload, uploadResume);
router.post("/analyze", isAuthenticated, analyzeResume);
router.get("/result/:id", isAuthenticated, getAnalysisResult);
router.get("/analyses", isAuthenticated, getUserAnalyses);
router.delete("/analyses/:id", isAuthenticated, deleteAnalysis);
router.get("/recommended-jobs", isAuthenticated, getRecommendedJobs);

export default router;
