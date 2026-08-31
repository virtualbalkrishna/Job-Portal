import express from "express";
import authenticateToken from "../middleware/isAuthenticated.js";
import isVerifiedRecruiter from "../middleware/isVerifiedRecruiter.js";
import { singleUpload } from "../middleware/multer.js";
import {
    getAllCompanies,
    getCompanyById,
    registerCompany,
    updateCompany
} from "../controllers/company.controller.js";

const router = express.Router();

// Route for recruiters to register a new company profile. Requires authentication.
router.route("/register").post(authenticateToken, isVerifiedRecruiter, registerCompany);

// Route for recruiters to fetch a list of all companies they have registered. Requires authentication.
router.route("/get").get(authenticateToken, getAllCompanies);

// Route to fetch details of a specific company by its ID (e.g., /get/69f36142011eee7e2da6092e). Requires authentication.
router.route("/get/:id").get(authenticateToken, getCompanyById);

// Route to update details or change the logo of an existing company. Requires authentication and handles file upload.
router.route("/update/:id").put(authenticateToken, isVerifiedRecruiter, singleUpload, updateCompany);

export default router;
