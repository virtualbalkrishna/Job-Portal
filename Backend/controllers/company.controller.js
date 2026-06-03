// job creat or post controller
import mongoose from "mongoose";
import { Company } from "../models/company.model.js";
import cloudinary from "../utils/cloud.js";
import getDataUri from "../utils/datauri.js";
import { assertCompanyOwner } from "../utils/ownership.js";

export const registerCompany = async (req, res) => {
    try {
        const { companyName, description, website, location } = req.body;
        if (!companyName) {
            return res.status(400).json({
                message: "Company name is required",
                success: false
            });
        }
        let company = await Company.findOne({ name: companyName });
        if (company) {
            return res.status(400).json({
                message: "Company already exists",
                success: false
            });
        }
        company = await Company.create({
            name: companyName,
            description,
            website,
            location,
            userId: req.user._id,
        });

        return res.status(201).json({
            message: "Company registered successfully",
            company,
            success: true,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};
export const getAllCompanies = async (req, res) => {
    try {
        const userId = req.user._id;// loggedin user id 
        const companies = await Company.find({ userId });
        if (!companies) {
            return res.status(404).json({
                message: "Companies not found",
                success: false
            });
        }

        // help for get in postman
        return res.status(200).json({
            message: "Companies found successfully",
            companies,
            success: true,
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
}
// Get company by id 
export const getCompanyById = async (req, res) => {
    try {
        const companyId = req.params.id;

        // Validation of company id
        if (!mongoose.Types.ObjectId.isValid(companyId)) {
            return res.status(400).json({
                message: "Invalid company id format",
                success: false
            });
        }

        const companyCheck = await assertCompanyOwner(companyId, req.user._id);
        if (!companyCheck.ok) {
            return res.status(companyCheck.status).json({
                message: companyCheck.message,
                success: false,
            });
        }

        return res.status(200).json({
            message: "Company found successfully",
            company: companyCheck.company,
            success: true
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
}
// update Company controller 

export const updateCompany = async (req, res) => {
    try {
        const { companyName, name, description, website, location } = req.body || {};
        const file = req.file;

        const companyId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(companyId)) {
            return res.status(400).json({
                message: "Invalid company id format",
                success: false
            });
        }

        const companyCheck = await assertCompanyOwner(companyId, req.user._id);
        if (!companyCheck.ok) {
            return res.status(companyCheck.status).json({
                message: companyCheck.message,
                success: false,
            });
        }

        const updateData = { name: companyName || name, description, website, location };

        if (file) {
            const fileUri = getDataUri(file);
            const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
            updateData.logo = cloudResponse.secure_url;
        }

        const company = await Company.findByIdAndUpdate(companyId, updateData, {
            returnDocument: 'after'
        });
        if (!company) {
            return res.status(404).json({
                message: "Company not found",
                success: false
            });
        }
        return res.status(200).json({
            message: "Company updated successfully",
            company,
            success: true
        });


    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
}
// delete company controller 