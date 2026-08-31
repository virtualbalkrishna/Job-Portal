import express from "express";
import {
    getMe,
    login,
    logout,
    register,
    updateProfile,
    proxyDownloadResume,
    toggleSavedJob,
    getSavedJobs,
    getPendingRecruiters,
    verifyRecruiter,
    getAdminStats,
    verifyEmail,
    resendOTP,
    forgotPassword,
    verifyForgotOTP,
    resetPassword,
    getAllUsersAdmin,
    updateUserAdmin,
    deleteUserAdmin,
    getAllJobsAdminList,
    deleteJobAdmin,
    getAllCompaniesAdminList,
    deleteCompanyAdmin,
    checkFaceLockStatus,
    registerFaceLock,
    toggleFaceLock,
    loginWithFace,
    changePassword,
} from "../controllers/user.controller.js";
import isAuthenticated from "../middleware/isAuthenticated.js";
import isAdmin from "../middleware/isAdmin.js";
import { singleUpload } from "../middleware/multer.js";
const router = express.Router();

// Route to register a new user. singleUpload middleware handles uploading the profile photo/resume
router.route("/register").post(singleUpload, register);

// Route to authenticate a user and give them a token
router.route("/login").post(login);

// Route to log out a user by clearing their token cookie
router.route("/logout").get(logout);

// Route to get the currently logged in user's profile details
router.route("/me").get(isAuthenticated, getMe);

// Route to update user profile. Requires authentication and handles file uploads
router.route("/profile/update").post(isAuthenticated, singleUpload, updateProfile);

// Route to fetch all jobs saved by the user
router.route("/saved-jobs").get(isAuthenticated, getSavedJobs);

// Route to add or remove a job from the user's saved jobs list
router.route("/saved-jobs/:jobId").post(isAuthenticated, toggleSavedJob);

// Route to view/download the user's resume through a proxy (bypasses direct cloud URLs)
router.route("/resume/proxy").get(proxyDownloadResume);

// --- Admin Routes ---
// Route to fetch all pending recruiters
router.route("/admin/pending-recruiters").get(isAuthenticated, isAdmin, getPendingRecruiters);

// Route to approve or reject a recruiter
router.route("/admin/verify-recruiter/:id").put(isAuthenticated, isAdmin, verifyRecruiter);

// Route to get portal-wide stats
router.route("/admin/stats").get(isAuthenticated, isAdmin, getAdminStats);

// Route to manage all users as admin
router.route("/admin/users").get(isAuthenticated, isAdmin, getAllUsersAdmin);
router.route("/admin/users/:id").put(isAuthenticated, isAdmin, updateUserAdmin).delete(isAuthenticated, isAdmin, deleteUserAdmin);

// Route to manage all jobs as admin
router.route("/admin/jobs").get(isAuthenticated, isAdmin, getAllJobsAdminList);
router.route("/admin/jobs/:id").delete(isAuthenticated, isAdmin, deleteJobAdmin);

// Route to manage all companies as admin
router.route("/admin/companies").get(isAuthenticated, isAdmin, getAllCompaniesAdminList);
router.route("/admin/companies/:id").delete(isAuthenticated, isAdmin, deleteCompanyAdmin);

// --- Email Verification Routes ---
// Route to verify a user's email with the OTP they received
router.route("/verify-email").post(verifyEmail);

// Route to resend the OTP to the user's email (rate-limited to 30s)
router.route("/resend-otp").post(resendOTP);

// --- Password Reset Routes ---
// Route to initiate the forgot-password flow (sends OTP to email)
router.route("/forgot-password").post(forgotPassword);

// Route to verify the forgot-password OTP and get a reset token
router.route("/verify-forgot-otp").post(verifyForgotOTP);

// Route to set a new password using a valid reset token
router.route("/reset-password").post(resetPassword);

// --- Change Password (logged-in user) ---
router.route("/change-password").post(isAuthenticated, changePassword);

// --- Face Lock Biometric Routes ---
router.route("/facelock/status").post(checkFaceLockStatus);
router.route("/facelock/register").post(isAuthenticated, registerFaceLock);
router.route("/facelock/toggle").post(isAuthenticated, toggleFaceLock);
router.route("/facelock/login").post(loginWithFace);

export default router;

