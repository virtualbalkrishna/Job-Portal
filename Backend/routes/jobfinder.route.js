import express from "express";
import isAuthenticated from "../middleware/isAuthenticated.js";
import { searchJobs, saveExternalProfile, getProfiles } from "../controllers/jobfinder.controller.js";

const router = express.Router();

router.post("/search", isAuthenticated, searchJobs);
router.post("/save-profile", isAuthenticated, saveExternalProfile);
router.get("/profiles", isAuthenticated, getProfiles);

export default router;
