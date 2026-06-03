import bcrypt from "bcryptjs";
import https from "https";
import http from "http";
import { User } from "../models/user.model.js";
import { Job } from "../models/job.model.js";
import jwt from "jsonwebtoken";
import cloudinary from "../utils/cloud.js";
import getDataUri from "../utils/datauri.js";
export const register = async (req, res) => {
    try {
        const { fullname, email, phoneNumber, password, role } = req.body;// copy past to postman body raw 
        if (!fullname || !email || !phoneNumber || !password || !role) {
            return res.status(401).json({
                message: "All fields are required",
                success: false
            });
        }
        if (/\d/.test(fullname)) {
            return res.status(400).json({
                message: "Fullname cannot contain numbers",
                success: false
            });
        }
        const lowerCaseRole = role.toLowerCase();
        const user = await User.findOne({ $or: [{ email }, { phoneNumber }] });
        if (user) {
            return res.status(401).json({
                message: "User already exists with this email or phone number",
                success: false
            });
        }
        // convert passwords to hashes
        const hashedPassword = await bcrypt.hash(password, 10);

        let profilePhotoUrl = "";
        if (req.file) {
            const fileUri = getDataUri(req.file);
            const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
            profilePhotoUrl = cloudResponse.secure_url;
        }

        // creating the user
        const newUser = new User({
            fullname,
            email,
            password: hashedPassword,
            role: lowerCaseRole,
            phoneNumber,
            profile: {
                profilePhoto: profilePhotoUrl
            }
        });

        // if properly done respond send 
        await newUser.save();//saved in database 


        return res.status(201).json({
            message: `Account created successfully for ${fullname}`,
            success: true,
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
            success: false,
        });
    }
};
// login controller
export const login = async (req, res) => {
    try {
        const { email, password, role } = req.body;

        if (!email || !password || !role) {
            return res.status(401).json({
                message: "All fields are required",
                success: false,
            });
        }
        // check if user exists
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                message: "Invalid email or password",
                success: false,
            });
        }
        // compare password
        const isMatchPassword = await bcrypt.compare(password, user.password);
        if (!isMatchPassword) {
            return res.status(404).json({
                message: "Invalid email or password",
                success: false,
            });
        }
        // check role
        if (user.role !== role) {
            return res.status(403).json({
                message: "You don't have the necessary role to access this resource",
                success: false,
            });
        }
        // generate token
        const tokenData = {
            userId: user._id,
        };
        const token = jwt.sign(tokenData, process.env.JWT_SECRET, {
            expiresIn: "1d",//expire time of token
        });
        user = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            profile: user.profile,
            savedJobs: user.savedJobs || [],
        };

        // token store in cookie(for best security we using best security)
        return res.status(200).cookie("token", token, {
            httpOnly: true,//only accessible by the server
            secure: false,//only sent over HTTPS
            sameSite: "Strict",//only sent over same site
            maxAge: 24 * 60 * 60 * 1000,//1 day
        }).json({
            message: `Welcome back ${user.fullname}`,
            user,//save user data in local storage 
            success: true,
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
            success: false,
        });
    }
};
// logout controller
export const logout = async (req, res) => {
    try {
        return res.status(200).cookie("token", "", {
            httpOnly: true,//only accessible by the server
            secure: false,//only sent over HTTPS
            sameSite: "strict",//only sent over same site
            maxAge: 0,// token immediately expire and clear
        }).json({
            message: "Logout successfully",
            success: true,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
            success: false,
        });
    }
};
// update profile controller
export const updateProfile = async (req, res) => {
    try {
        const { fullname, email, phoneNumber, bio, skills, fileType } = req.body;
        const file = req.file;    // req.file  for file add
        const resolvedFileType = fileType || "resume";
        console.log("Profile update payload:", { fullname, email, phoneNumber, bio, skills, fileType: resolvedFileType });

        const userId = req.user._id;//from middleware
        let user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false,
            });
        }

        if (file) {
            const fileUri = getDataUri(file);
            if (fileType === "profilePhoto") {
                const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
                user.profile.profilePhoto = cloudResponse.secure_url;
            } else {
                const currentFullname = fullname || user.fullname;
                const cloudResponse = await cloudinary.uploader.upload(fileUri.content, { 
                    resource_type: "raw",
                    public_id: `${currentFullname.replace(/\s+/g, '_')}_Resume.pdf`
                });
                user.profile.resume = cloudResponse.secure_url;
                user.profile.resumeOriginalName = file.originalname;
            }
        }

        let skillsArray = [];
        if (typeof skills === "string" && skills.trim()) {
            skillsArray = skills
                .split(",")
                .map((skill) => skill.trim())
                .filter(Boolean);
        }

        // update database profile
        if (fullname) {
            if (/\d/.test(fullname)) {
                return res.status(400).json({
                    message: "Fullname cannot contain numbers",
                    success: false
                });
            }
            user.fullname = fullname;
        }
        if (email) {
            user.email = email;
        }
        if (phoneNumber) {
            user.phoneNumber = phoneNumber;
        }
        if (bio) {
            user.profile.bio = bio;
        }
        if (skills) {
            user.profile.skills = skillsArray;
        }
        // resume
        // resume
        await user.save();

        user = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            profile: user.profile,
        };
        return res.status(200).json({
            message: "Profile updated successfully",
            user,
            success: true,
        });
    } catch (error) {
        console.error("Update profile error:", error);
        return res.status(500).json({
            message: "Server error updating profile: " + error.message,
            success: false,
        });
    }
};

export const getMe = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false,
            });
        }

        const userData = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            profile: user.profile,
            savedJobs: user.savedJobs || [],
        };

        return res.status(200).json({
            user: userData,
            success: true,
        });
    } catch (error) {
        console.error("Get user error:", error);
        return res.status(500).json({
            message: "Server error fetching user: " + error.message,
            success: false,
        });
    }
};

export const toggleSavedJob = async (req, res) => {
    try {
        const userId = req.user._id;
        const jobId = req.params.jobId;

        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ message: "Job not found", success: false });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        const alreadySaved = (user.savedJobs || []).some((id) => String(id) === String(jobId));

        if (alreadySaved) {
            user.savedJobs = (user.savedJobs || []).filter((id) => String(id) !== String(jobId));
        } else {
            user.savedJobs = [...(user.savedJobs || []), jobId];
        }

        await user.save();

        return res.status(200).json({
            message: alreadySaved ? "Removed from saved jobs" : "Saved for later",
            saved: !alreadySaved,
            savedJobs: user.savedJobs || [],
            success: true,
        });
    } catch (error) {
        console.error("Toggle saved job error:", error);
        return res.status(500).json({
            message: "Internal server error",
            success: false,
        });
    }
};

export const getSavedJobs = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        const ids = user.savedJobs || [];
        const jobs = await Job.find({ _id: { $in: ids } })
            .populate({ path: "company" })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Saved jobs fetched",
            jobs,
            success: true,
        });
    } catch (error) {
        console.error("Get saved jobs error:", error);
        return res.status(500).json({
            message: "Internal server error",
            success: false,
        });
    }
};

export const proxyDownloadResume = async (req, res) => {
    try {
        const { url, filename } = req.query;
        if (!url) return res.status(400).json({ message: "URL is required" });

        // Handle both http and https
        const parsedUrl = new URL(url);
        const client = parsedUrl.protocol === 'https:' ? https : http;

        client.get(url, (cloudRes) => {
            if (cloudRes.statusCode !== 200) {
                return res.status(404).json({ message: "Failed to download from cloud" });
            }

            res.setHeader('Content-Disposition', `attachment; filename="${filename || 'Resume.pdf'}"`);
            res.setHeader('Content-Type', cloudRes.headers['content-type'] || 'application/pdf');

            cloudRes.pipe(res);
        }).on('error', (err) => {
            console.error("Proxy download error:", err);
            res.status(500).json({ message: "Server error downloading resume" });
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};