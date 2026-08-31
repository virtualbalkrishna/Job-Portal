// job creat or post controller
import mongoose from "mongoose";
import { Company } from "../models/company.model.js";
import cloudinary from "../utils/cloud.js";
import getDataUri from "../utils/datauri.js";
import { assertCompanyOwner } from "../utils/ownership.js";

// Controller to register a new company
import { User } from "../models/user.model.js";
import { TokenTransaction } from "../models/tokenTransaction.model.js";

export const registerCompany = async (req, res) => {
    try {
        const { companyName, description, website, location, mapUrl } = req.body;
        if (!companyName) {
            return res.status(400).json({
                message: "Company name is required",
                success: false
            });
        }
        
        // Prevent registering multiple companies with the exact same name
        let company = await Company.findOne({ name: companyName });
        if (company) {
            return res.status(400).json({
                message: "Company already exists",
                success: false
            });
        }

        const userId = req.user._id;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        const cost = 15;
        let isFreeUsage = false;

        // Apply token deduction to recruiters
        if (user.role === "recruiter") {
            if (user.freeUsageCount < 3) {
                user.freeUsageCount += 1;
                isFreeUsage = true;
            } else {
                if (user.tokens < cost) {
                    return res.status(400).json({
                        message: `Insufficient tokens. You need ${cost} tokens to register a company, but you have ${user.tokens}.`,
                        success: false,
                        requiresTokens: true
                    });
                }
                user.tokens -= cost;
            }
            await user.save();

            // Create transaction log
            await TokenTransaction.create({
                userId,
                planName: "Register Company",
                tokens: cost,
                paymentMethod: "Deduction",
                status: "approved",
                type: "consume",
                description: isFreeUsage 
                    ? `Registered company ${companyName} (Free Action)` 
                    : `Registered company ${companyName} (Used ${cost} tokens)`
            });
        }
        
        // Create the company record, tying it to the recruiter who created it
        company = await Company.create({
            name: companyName,
            description,
            website,
            location,
            mapUrl,
            userId: req.user._id,
        });

        const userData = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            status: user.status,
            profile: user.profile,
            savedJobs: user.savedJobs || [],
            tokens: user.tokens ?? 0,
            freeUsageCount: user.freeUsageCount ?? 0
        };

        return res.status(201).json({
            message: isFreeUsage
                ? `Company registered successfully. Remaining free trials: ${3 - user.freeUsageCount}`
                : "Company registered successfully",
            company,
            user: userData,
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

// Controller to get all companies registered by the currently logged-in recruiter
export const getAllCompanies = async (req, res) => {
    try {
        const userId = req.user._id;
        const companies = await Company.find({ userId });
        if (!companies) {
            return res.status(404).json({
                message: "Companies not found",
                success: false
            });
        }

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

// Controller to get details of a specific company by its ID
export const getCompanyById = async (req, res) => {
    try {
        const companyId = req.params.id;

        // Validation to ensure the ID is a valid MongoDB ObjectId format
        if (!mongoose.Types.ObjectId.isValid(companyId)) {
            return res.status(400).json({
                message: "Invalid company id format",
                success: false
            });
        }

        // Security check: ensure the user requesting the company details is the owner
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

// Controller to update an existing company's details, including its logo
export const updateCompany = async (req, res) => {
    try {
        const { companyName, name, description, website, location, mapUrl } = req.body || {};
        const file = req.file; // The logo file uploaded via multer

        const companyId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(companyId)) {
            return res.status(400).json({
                message: "Invalid company id format",
                success: false
            });
        }

        // Security check: ensure the user attempting to update the company is the owner
        const companyCheck = await assertCompanyOwner(companyId, req.user._id);
        if (!companyCheck.ok) {
            return res.status(companyCheck.status).json({
                message: companyCheck.message,
                success: false,
                
            });
        }

        // Prepare the data payload for the update
        const updateData = { name: companyName || name, description, website, location, mapUrl };

        // If a new logo file was provided, upload it to Cloudinary and add the URL to the update payload
        if (file) {
            const fileUri = getDataUri(file);
            const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
            updateData.logo = cloudResponse.secure_url;
        }

        // Perform the update in the database and return the newly updated document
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