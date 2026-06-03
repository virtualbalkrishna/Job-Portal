import express from "express";
import authenticateToken from "../middleware/isAuthenticated.js";
import { singleUpload } from "../middleware/multer.js";
import {
    getAllCompanies,
    getCompanyById,
    registerCompany,
    updateCompany
} from "../controllers/company.controller.js";

const router = express.Router();
router.route("/register").post(authenticateToken, registerCompany);
router.route("/get").get(authenticateToken, getAllCompanies);
router.route("/get/:id").get(authenticateToken, getCompanyById);// cimpany id like 69f36142011eee7e2da6092e
router.route("/update/:id").put(authenticateToken, singleUpload, updateCompany);

export default router;

