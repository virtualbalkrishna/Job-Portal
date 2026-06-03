import express from "express";
import authenticateToken from "../middleware/isAuthenticated.js";
import {
    getAdminJobById,
    getAdminJobs,
    getAllJobs,
    getJobById,
    postJob,
    updateJob,
} from "../controllers/job.controller.js";

const router = express.Router();

router.route("/post").post(authenticateToken, postJob);
router.route("/get").get(getAllJobs);
router.route("/getadminjobs").get(authenticateToken, getAdminJobs);
router.route("/admin/:id").get(authenticateToken, getAdminJobById);
router.route("/get/:id").get(getJobById);
router.route("/update/:id").put(authenticateToken, updateJob);
export default router;


