import express from "express";
import authenticateToken from "../middleware/isAuthenticated.js";
import isVerifiedRecruiter from "../middleware/isVerifiedRecruiter.js";
import {
    getAdminJobById,
    getAdminJobs,
    getAllJobs,
    getJobById,
    postJob,
    updateJob,
} from "../controllers/job.controller.js";

const router = express.Router();

// Route for recruiters to create and post a new job. Requires the user to be logged in (authenticateToken).
router.route("/post").post(authenticateToken, isVerifiedRecruiter, postJob);

// Route to fetch all publicly available jobs for job seekers to browse. No authentication required.
router.route("/get").get(getAllJobs);

// Route for recruiters to fetch all the jobs they specifically have created. Requires authentication.
router.route("/getadminjobs").get(authenticateToken, getAdminJobs);

// Route for recruiters to fetch a specific job they posted by its unique ID. Requires authentication.
router.route("/admin/:id").get(authenticateToken, getAdminJobById);

// Route for anyone to fetch details of a specific job by its ID (e.g., when clicking on a job card).
router.route("/get/:id").get(getJobById);

// Route for recruiters to edit/update an existing job posting they own. Requires authentication.
router.route("/update/:id").put(authenticateToken, isVerifiedRecruiter, updateJob);

export default router;
