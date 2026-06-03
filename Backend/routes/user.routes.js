import express from "express";
import {
    getMe,
    login,
    logout,
    register,
    updateProfile,
    proxyDownloadResume,
    toggleSavedJob,
    getSavedJobs
} from "../controllers/user.controller.js";
import isAuthenticated from "../middleware/isAuthenticated.js";
import { singleUpload } from "../middleware/multer.js";
const router = express.Router();

router.route("/register").post(singleUpload, register);
router.route("/login").post(login);
router.route("/logout").get(logout);
router.route("/me").get(isAuthenticated, getMe);
router.route("/profile/update").post(isAuthenticated, singleUpload, updateProfile);
router.route("/saved-jobs").get(isAuthenticated, getSavedJobs);
router.route("/saved-jobs/:jobId").post(isAuthenticated, toggleSavedJob);
router.route("/resume/download").get(proxyDownloadResume);

export default router;
