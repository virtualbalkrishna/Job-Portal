import express from "express";
import authenticateToken from "../middleware/isAuthenticated.js";
import {
    applyJob,
    getApplicants,
    getAppliedJob,
    updateStatus,
    analyzeApplicant,
    analyzeAllApplicants,
} from "../controllers/application.controller.js";

const router = express.Router();

// Route for a student/job seeker to apply for a specific job by its ID. Requires login.
router.route("/apply/:id").get(authenticateToken, applyJob);

// Route for a job seeker to fetch a list of all the jobs they have applied to. Requires login.
router.route("/get").get(authenticateToken, getAppliedJob);

// Route for a recruiter to get a list of all users who applied to a specific job they posted. Requires login.
router.route("/:id/applicants").get(authenticateToken, getApplicants);

// Route for a recruiter to update the status (e.g., 'accepted', 'rejected') of a specific application. Requires login.
router.route("/status/:id/update").post(authenticateToken, updateStatus);

// Route for a recruiter to run AI analysis on a single applicant
router.route("/analyze/:id").get(authenticateToken, analyzeApplicant);

// Route for a recruiter to run AI analysis on all applicants for a job
router.route("/analyze-all/:jobId").get(authenticateToken, analyzeAllApplicants);

export default router;
