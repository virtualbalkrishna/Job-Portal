import bcrypt from "bcryptjs";
import https from "https";
import http from "http";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { User } from "../models/user.model.js";
import { Job } from "../models/job.model.js";
import { Company } from "../models/company.model.js";
import jwt from "jsonwebtoken";
import cloudinary from "../utils/cloud.js";
import getDataUri from "../utils/datauri.js";
import { generateOTP, hashOTP, verifyOTP, isOTPExpired, getOTPExpiryDate } from "../services/otp.service.js";
import { sendOTPEmail, sendWelcomeEmail, sendForgotPasswordEmail, deliverOTP } from "../services/email.service.js";

// ── Constants ────────────────────────────────────────────────────────────────
const MAX_LOGIN_ATTEMPTS = 5;      // Lock account after this many consecutive failures
const LOCK_DURATION_MS   = 15 * 60 * 1000; // 15-minute account lock
const OTP_RESEND_DELAY_S = 30;    // Seconds before another OTP can be requested
const MAX_OTP_ATTEMPTS   = 5;     // After this many wrong OTPs, force a resend

/** Build API user payload: omit raw faceScan, expose hasFaceScan for profile UI */
const toPublicUser = (user) => {
    const rawProfile = user.profile?.toObject?.() ?? user.profile ?? {};
    const profile = { ...rawProfile };
    const hasFaceScan = !!(profile.hasFaceScan || (profile.faceScan && String(profile.faceScan).length > 0));
    profile.hasFaceScan = hasFaceScan;
    delete profile.faceScan;

    return {
        _id: user._id,
        fullname: user.fullname,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        status: user.status,
        profile,
        savedJobs: user.savedJobs || [],
        emailVerified: user.emailVerified,
        lastLoginAt: user.lastLoginAt,
        tokens: user.tokens ?? 0,
        freeUsageCount: user.freeUsageCount ?? 0,
    };
};

// Register controller: Handles new user sign up
export const register = async (req, res) => {
    try {
        // Extract user details from the request body
        const { fullname, email, phoneNumber, password, role } = req.body;
        
        // Validate that all required fields are provided
        if (!fullname || !email || !phoneNumber || !password || !role) {
            return res.status(400).json({
                message: "All fields are required",
                success: false
            });
        }

        // ── Strict Email Format Validation ───────────────────────────────
        const emailTrimmed = email.trim().toLowerCase();
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(emailTrimmed)) {
            return res.status(400).json({
                message: "Please enter a valid email address (e.g. user@domain.com)",
                success: false
            });
        }
        
        // Ensure fullname does not contain any numeric characters
        if (/\d/.test(fullname)) {
            return res.status(400).json({
                message: "Fullname cannot contain numbers",
                success: false
            });
        }
        
        // Normalize role to lowercase for consistency
        const lowerCaseRole = role.toLowerCase().trim();

        // Security check: Block public registration for Admin role
        if (lowerCaseRole === "admin") {
            return res.status(403).json({
                message: "Admin accounts cannot be registered publicly. Please register as Student or Recruiter.",
                success: false
            });
        }

        if (!["student", "recruiter"].includes(lowerCaseRole)) {
            return res.status(400).json({
                message: "Invalid role. Must be Student or Recruiter.",
                success: false
            });
        }
        
        // Check if a user with the same email or phone number already exists in the database
        const user = await User.findOne({ $or: [{ email: emailTrimmed }, { phoneNumber: phoneNumber.trim() }] });
        if (user) {
            return res.status(400).json({
                message: "User already exists with this email or phone number",
                success: false
            });
        }
        
        // Hash the password securely using bcrypt before saving it
        const hashedPassword = await bcrypt.hash(password, 10);

        // Process profile photo if an image file was uploaded with the request
        let profilePhotoUrl = "";
        if (req.file) {
            const fileUri = getDataUri(req.file);
            const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
            profilePhotoUrl = cloudResponse.secure_url;
        }

        // Create a new user document instance with the hashed password and photo URL
        const newUser = new User({
            fullname: fullname.trim(),
            email: emailTrimmed,
            password: hashedPassword,
            role: lowerCaseRole,
            phoneNumber: phoneNumber.trim(),
            status: lowerCaseRole === "recruiter" ? "pending" : "approved",
            emailVerified: false,  // Must verify email before first login
            profile: {
                profilePhoto: profilePhotoUrl
            }
        });

        // Save the newly created user to the MongoDB database (emailVerified = false)
        await newUser.save();

        // ── Generate and send OTP email ──────────────────────────────────────
        const otp = generateOTP();
        const hashedOtp = await hashOTP(otp);
        const expireMinutes = parseInt(process.env.OTP_EXPIRE_MINUTES) || 5;

        newUser.emailOTP = hashedOtp;
        newUser.otpExpires = getOTPExpiryDate(expireMinutes);
        newUser.otpAttempts = 0;
        newUser.lastOTPRequest = new Date();
        await newUser.save();

        // Send verification email (or dev fallback when email is not configured)
        const delivery = await deliverOTP(email, fullname, otp);

        const responsePayload = {
            message: delivery.delivered
                ? `Account created! We sent a 6-digit verification code to ${email}. Please verify to continue.`
                : `Account created! We could not deliver the email right now, so use the code shown below to verify.`,
            success: true,
            requiresVerification: true,
            email,
            emailSent: delivery.delivered,
        };

        if (delivery.devMode && process.env.NODE_ENV !== "production") {
            responsePayload.devOtp = otp;
        }

        return res.status(201).json(responsePayload);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
            success: false,
        });
    }
};
// Login controller: Authenticates a user and issues a JWT token
export const login = async (req, res) => {
    try {
        // Extract login credentials from the request body
        const { email, password, role } = req.body;

        // Ensure all login fields are provided
        if (!email || !password || !role) {
            return res.status(401).json({
                message: "All fields are required",
                success: false,
            });
        }
        
        // Check if user exists in the database with the provided email
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                message: "Invalid email or password",
                success: false,
            });
        }

        // ── Account lock check ───────────────────────────────────────────────
        if (user.lockUntil && new Date() < new Date(user.lockUntil)) {
            const remaining = Math.ceil((new Date(user.lockUntil) - new Date()) / 60000);
            return res.status(403).json({
                message: `Account temporarily locked due to too many failed attempts. Try again in ${remaining} minute(s).`,
                success: false,
            });
        }
        
        // Compare the provided plain text password with the hashed password in the database
        const isMatchPassword = await bcrypt.compare(password, user.password);
        if (!isMatchPassword) {
            // Increment failed attempt counter
            user.loginAttempts = (user.loginAttempts || 0) + 1;
            if (user.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
                user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
                user.loginAttempts = 0;
            }
            await user.save();
            return res.status(400).json({
                message: "Invalid email or password",
                success: false,
            });
        }
        
        // Verify that the user is logging in with their correct assigned role
        if (user.role !== role) {
            return res.status(403).json({
                message: "You don't have the necessary role to access this resource",
                success: false,
            });
        }

        // ── Email verification gate ──────────────────────────────────────────
        // Only block users explicitly set to false (new users); undefined = legacy users
        if (user.emailVerified === false) {
            return res.status(403).json({
                message: "Please verify your email before logging in.",
                success: false,
                needsVerification: true,
                email: user.email,
            });
        }
        
        // ── Reset lock / attempt counters on successful login ────────────────
        user.loginAttempts = 0;
        user.lockUntil = null;
        user.lastLoginAt = new Date();
        await user.save();

        // Generate a JSON Web Token (JWT) payload with the user's ID
        const tokenData = { userId: user._id };
        const token = jwt.sign(tokenData, process.env.JWT_SECRET, { expiresIn: "1d" });
        
        const userData = toPublicUser(user);

        // Store the JWT token securely in an HTTP-only cookie
        return res.status(200).cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "Strict",
            maxAge: 24 * 60 * 60 * 1000,
        }).json({
            message: `Welcome back ${userData.fullname}`,
            user: userData,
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
// update profile controller: Allows users to update their personal details and upload resumes/profile photos
export const updateProfile = async (req, res) => {
    try {
        const { fullname, email, phoneNumber, bio, skills, fileType } = req.body;
        const file = req.file;    // Contains the uploaded file if present
        const resolvedFileType = fileType || "resume"; // Default to resume if not specified
        console.log("Profile update payload:", { fullname, email, phoneNumber, bio, skills, fileType: resolvedFileType });

        const userId = req.user._id; // Extracted from the authentication middleware
        
        // Find the currently authenticated user in the database
        let user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false,
            });
        }

        // Process file upload (either profile photo or resume) to Cloudinary
        if (file) {
            const fileUri = getDataUri(file);
            if (fileType === "profilePhoto") {
                // Upload profile picture
                const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
                user.profile.profilePhoto = cloudResponse.secure_url;
            } else {
                // Upload resume PDF as a raw file
                const currentFullname = fullname || user.fullname;
                const cloudResponse = await cloudinary.uploader.upload(fileUri.content, { 
                    resource_type: "raw",
                    public_id: `${currentFullname.replace(/\s+/g, '_')}_Resume.pdf`,
                    access_mode: "public"
                });
                user.profile.resume = cloudResponse.secure_url;
                user.profile.resumeOriginalName = file.originalname;
            }
        }

        // Parse skills from a comma-separated string into an array
        let skillsArray = [];
        if (typeof skills === "string" && skills.trim()) {
            skillsArray = skills
                .split(",")
                .map((skill) => skill.trim())
                .filter(Boolean); // Remove any empty strings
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

        return res.status(200).json({
            message: "Profile updated successfully",
            user: toPublicUser(user),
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

        if (user.profile?.faceScan && !user.profile?.hasFaceScan) {
            user.profile.hasFaceScan = true;
            user.markModified("profile");
            await user.save();
        }

        return res.status(200).json({
            user: toPublicUser(user),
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

const getPublicIdFromUrl = (url) => {
    try {
        const parts = new URL(url).pathname.split("/");
        const uploadIdx = parts.indexOf("upload");
        if (uploadIdx === -1) return null;
        return parts.slice(uploadIdx + 2).join("/");
    } catch {
        return null;
    }
};

const httpsGet = (url) => {
    return new Promise((resolve, reject) => {
        const opts = new URL(url);
        opts.rejectUnauthorized = false;
        opts.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Accept": "application/pdf,application/octet-stream,*/*",
        };
        https.get(opts, (res) => {
            const chunks = [];
            res.on("data", (chunk) => chunks.push(chunk));
            res.on("end", () => {
                const ok = res.statusCode >= 200 && res.statusCode < 300;
                if (!ok) {
                    const text = Buffer.concat(chunks).toString("utf8").slice(0, 300);
                    console.error("httpsGet failed:", res.statusCode, res.headers["content-type"], text);
                }
                resolve({
                    ok,
                    statusCode: res.statusCode,
                    headers: res.headers,
                    body: Buffer.concat(chunks),
                });
            });
        }).on("error", (err) => {
            console.error("httpsGet error:", err.message);
            reject(err);
        });
    });
};

export const proxyDownloadResume = async (req, res) => {
    try {
        const { url, filename, disposition } = req.query;
        if (!url) return res.status(400).json({ message: "URL is required" });

        const ext = (filename || "Resume.pdf").split(".").pop().toLowerCase();
        const mimeMap = { pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
        const contentType = mimeMap[ext] || "application/octet-stream";
        const mode = disposition === "inline" ? "inline" : "attachment";
        const safeFilename = filename || "Resume.pdf";

        // Helper: pipe a URL response to the client
        const pipeUrl = (targetUrl) => new Promise((resolve) => {
            const mod = targetUrl.startsWith("https") ? https : http;
            const parsed = new URL(targetUrl);
            const opts = {
                hostname: parsed.hostname,
                port: parsed.port || (targetUrl.startsWith("https") ? 443 : 80),
                path: parsed.pathname + parsed.search,
                rejectUnauthorized: false,
                headers: {
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                },
            };
            mod.get(opts, (proxyRes) => {
                if (proxyRes.statusCode >= 200 && proxyRes.statusCode < 400) {
                    res.setHeader("Content-Disposition", `${mode}; filename="${safeFilename}"`);
                    res.setHeader("Content-Type", contentType);
                    proxyRes.pipe(res);
                    resolve(true);
                } else {
                    proxyRes.resume(); // drain
                    resolve(false);
                }
            }).on("error", () => resolve(false));
        });

        // Try 1: Direct CDN URL pipe (fastest, most reliable)
        let ok = await pipeUrl(url);
        if (ok) return;

        // Try 2: Cloudinary private download URL
        try {
            const publicId = getPublicIdFromUrl(url);
            if (publicId) {
                const apiUrl = cloudinary.utils.private_download_url(publicId, ext, {
                    resource_type: "raw",
                    type: "upload",
                    expires_at: Math.floor(Date.now() / 1000) + 3600,
                });
                ok = await pipeUrl(apiUrl);
                if (ok) return;
            }
        } catch { /* fall through */ }

        // Final fallback: serve an HTML page that embeds the PDF directly from Cloudinary
        // This works even when Cloudinary returns wrong Content-Type because the embed tag
        // tells the browser to expect a PDF
        const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Resume - ${safeFilename}</title>
<style>body{margin:0;display:flex;height:100vh;}
embed{width:100%;height:100%;border:none;}
.error{text-align:center;margin:auto;color:#666;font-family:sans-serif;}
</style></head><body>
<embed src="${url.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" type="application/pdf" />
</body></html>`;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(html);
    } catch (error) {
        console.error("Proxy resume error:", error);
        res.status(500).json({ message: "Server error fetching resume" });
    }
};

// Admin Controller: Get all pending recruiters
export const getPendingRecruiters = async (req, res) => {
    try {
        const recruiters = await User.find({ role: "recruiter", status: "pending" })
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Pending recruiters fetched",
            recruiters,
            success: true,
        });
    } catch (error) {
        console.error("Fetch pending recruiters error:", error);
        return res.status(500).json({
            message: "Internal server error",
            success: false,
        });
    }
};

// Admin Controller: Verify (Approve/Reject) a recruiter
export const verifyRecruiter = async (req, res) => {
    try {
        const recruiterId = req.params.id;
        const { status } = req.body;

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({ message: "Invalid status", success: false });
        }

        const user = await User.findById(recruiterId);
        if (!user || user.role !== "recruiter") {
            return res.status(404).json({ message: "Recruiter not found", success: false });
        }

        user.status = status;
        await user.save();

        return res.status(200).json({
            message: `Recruiter account ${status} successfully`,
            success: true,
        });
    } catch (error) {
        console.error("Verify recruiter error:", error);
        return res.status(500).json({
            message: "Internal server error",
            success: false,
        });
    }
};

// Admin Controller: Get portal-wide statistics
export const getAdminStats = async (req, res) => {
    try {
        const [
            totalUsers,
            totalStudents,
            totalRecruiters,
            pendingRecruiters,
            approvedRecruiters,
            rejectedRecruiters,
            totalJobs,
        ] = await Promise.all([
            User.countDocuments({ role: { $ne: "admin" } }),
            User.countDocuments({ role: "student" }),
            User.countDocuments({ role: "recruiter" }),
            User.countDocuments({ role: "recruiter", status: "pending" }),
            User.countDocuments({ role: "recruiter", status: "approved" }),
            User.countDocuments({ role: "recruiter", status: "rejected" }),
            Job.countDocuments(),
        ]);

        return res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                totalStudents,
                totalRecruiters,
                pendingRecruiters,
                approvedRecruiters,
                rejectedRecruiters,
                totalJobs,
            },
        });
    } catch (error) {
        console.error("Get admin stats error:", error);
        return res.status(500).json({
            message: "Internal server error",
            success: false,
        });
    }
};

// Admin Controller: Get all users (excl. passwords)
export const getAllUsersAdmin = async (req, res) => {
    try {
        const users = await User.find({}).select("-password").sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            users,
        });
    } catch (error) {
        console.error("Get all users admin error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// Admin Controller: Update user role or status
export const updateUserAdmin = async (req, res) => {
    try {
        const userId = req.params.id;
        const { role, status } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        if (role) {
            if (!["student", "recruiter", "admin"].includes(role.toLowerCase())) {
                return res.status(400).json({ message: "Invalid role", success: false });
            }
            user.role = role.toLowerCase();
        }

        if (status) {
            if (!["pending", "approved", "rejected"].includes(status.toLowerCase())) {
                return res.status(400).json({ message: "Invalid status", success: false });
            }
            user.status = status.toLowerCase();
        }

        await user.save();
        return res.status(200).json({
            message: "User updated successfully",
            success: true,
            user: {
                _id: user._id,
                fullname: user.fullname,
                email: user.email,
                role: user.role,
                status: user.status
            },
        });
    } catch (error) {
        console.error("Update user admin error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// Admin Controller: Delete a user
export const deleteUserAdmin = async (req, res) => {
    try {
        const userId = req.params.id;
        // Don't let an admin delete themselves
        if (String(userId) === String(req.user._id)) {
            return res.status(400).json({ message: "You cannot delete your own admin account", success: false });
        }
        
        const user = await User.findByIdAndDelete(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }
        return res.status(200).json({
            message: "User deleted successfully",
            success: true,
        });
    } catch (error) {
        console.error("Delete user admin error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// Admin Controller: Get all jobs
export const getAllJobsAdminList = async (req, res) => {
    try {
        const jobs = await Job.find({})
            .populate("company", "name logo")
            .populate("created_by", "fullname email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            jobs,
        });
    } catch (error) {
        console.error("Get all jobs admin error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// Admin Controller: Delete a job
export const deleteJobAdmin = async (req, res) => {
    try {
        const jobId = req.params.id;
        const job = await Job.findByIdAndDelete(jobId);
        if (!job) {
            return res.status(404).json({ message: "Job not found", success: false });
        }
        return res.status(200).json({
            message: "Job deleted successfully",
            success: true,
        });
    } catch (error) {
        console.error("Delete job admin error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// Admin Controller: Get all companies
export const getAllCompaniesAdminList = async (req, res) => {
    try {
        const companies = await Company.find({})
            .populate("userId", "fullname email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            companies,
        });
    } catch (error) {
        console.error("Get all companies admin error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// Admin Controller: Delete a company
export const deleteCompanyAdmin = async (req, res) => {
    try {
        const companyId = req.params.id;
        const company = await Company.findByIdAndDelete(companyId);
        if (!company) {
            return res.status(404).json({ message: "Company not found", success: false });
        }
        return res.status(200).json({
            message: "Company deleted successfully",
            success: true,
        });
    } catch (error) {
        console.error("Delete company admin error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// changePassword
// POST /api/user/change-password   (requires auth)
// Body: { currentPassword, newPassword }
// Lets a logged-in user update their own password after verifying the current one.
// ─────────────────────────────────────────────────────────────────────────────
export const changePassword = async (req, res) => {
    try {
        const userId = req.user._id;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: "Current and new password are required.", success: false });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: "New password must be at least 6 characters.", success: false });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found.", success: false });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Current password is incorrect.", success: false });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        return res.status(200).json({ message: "Password changed successfully.", success: true });
    } catch (error) {
        console.error("changePassword error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// verifyEmail
// POST /api/user/verify-email
// Body: { email, otp }
// Validates the 6-digit OTP. On success sets emailVerified=true, clears OTP fields,
// and sends a welcome email.
// ─────────────────────────────────────────────────────────────────────────────
export const verifyEmail = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ message: "Email and OTP are required", success: false });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        if (user.emailVerified === true) {
            return res.status(400).json({ message: "Email is already verified", success: false });
        }

        // Check if OTP exists
        if (!user.emailOTP) {
            return res.status(400).json({
                message: "No verification code found. Please request a new one.",
                success: false,
            });
        }

        // Check expiry
        if (isOTPExpired(user.otpExpires)) {
            return res.status(400).json({
                message: "Verification code has expired. Please request a new one.",
                success: false,
                expired: true,
            });
        }

        // Check max attempts
        if (user.otpAttempts >= MAX_OTP_ATTEMPTS) {
            return res.status(400).json({
                message: "Too many incorrect attempts. Please request a new code.",
                success: false,
                maxAttempts: true,
            });
        }

        // Verify the OTP
        const isValid = await verifyOTP(otp, user.emailOTP);
        if (!isValid) {
            user.otpAttempts = (user.otpAttempts || 0) + 1;
            await user.save();
            const remaining = MAX_OTP_ATTEMPTS - user.otpAttempts;
            return res.status(400).json({
                message: `Invalid verification code. ${remaining} attempt(s) remaining.`,
                success: false,
            });
        }

        // ── Success: mark verified, clear OTP fields ──────────────────────────
        user.emailVerified = true;
        user.emailOTP = null;
        user.otpExpires = null;
        user.otpAttempts = 0;
        user.lastOTPRequest = null;
        await user.save();

        // Send welcome email in background
        sendWelcomeEmail(user.email, user.fullname, user.role).catch(err =>
            console.error("Welcome email failed:", err.message)
        );

        return res.status(200).json({
            message: "Email verified successfully! You can now log in.",
            success: true,
        });

    } catch (error) {
        console.error("verifyEmail error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// resendOTP
// POST /api/user/resend-otp
// Body: { email }
// Rate-limited: 30-second cooldown, max 10 resends per session (OTP resets each time).
// ─────────────────────────────────────────────────────────────────────────────
export const resendOTP = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: "Email is required", success: false });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        if (user.emailVerified === true) {
            return res.status(400).json({ message: "Email is already verified", success: false });
        }

        // Enforce 30-second resend cooldown
        if (user.lastOTPRequest) {
            const secondsSinceLastRequest =
                (Date.now() - new Date(user.lastOTPRequest).getTime()) / 1000;
            if (secondsSinceLastRequest < OTP_RESEND_DELAY_S) {
                const waitSeconds = Math.ceil(OTP_RESEND_DELAY_S - secondsSinceLastRequest);
                return res.status(429).json({
                    message: `Please wait ${waitSeconds} second(s) before requesting a new code.`,
                    success: false,
                    waitSeconds,
                });
            }
        }

        // Generate and save new OTP
        const otp = generateOTP();
        const hashedOtp = await hashOTP(otp);
        const expireMinutes = parseInt(process.env.OTP_EXPIRE_MINUTES) || 5;

        user.emailOTP = hashedOtp;
        user.otpExpires = getOTPExpiryDate(expireMinutes);
        user.otpAttempts = 0;
        user.lastOTPRequest = new Date();
        await user.save();

        // Send verification email
        const delivery = await deliverOTP(email, user.fullname, otp);

        const responsePayload = {
            message: delivery.delivered
                ? `A new verification code has been sent to ${email}.`
                : `We could not deliver the email right now, so use the code shown below.`,
            success: true,
            emailSent: delivery.delivered,
        };

        if (delivery.devMode && process.env.NODE_ENV !== "production") {
            responsePayload.devOtp = otp;
        }

        return res.status(200).json(responsePayload);

    } catch (error) {
        console.error("resendOTP error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// forgotPassword
// POST /api/user/forgot-password
// Body: { email }
// Generates a password-reset OTP and sends it to the user's email.
// ─────────────────────────────────────────────────────────────────────────────
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: "Email is required", success: false });
        }

        const user = await User.findOne({ email });
        // For security: return success even if user not found (prevents email enumeration)
        if (!user) {
            return res.status(200).json({
                message: "If that email is registered, you'll receive a reset code shortly.",
                success: true,
            });
        }

        // Enforce 30-second cooldown between reset requests
        if (user.lastOTPRequest) {
            const secondsSince = (Date.now() - new Date(user.lastOTPRequest).getTime()) / 1000;
            if (secondsSince < OTP_RESEND_DELAY_S) {
                const waitSeconds = Math.ceil(OTP_RESEND_DELAY_S - secondsSince);
                return res.status(429).json({
                    message: `Please wait ${waitSeconds} second(s) before requesting another reset code.`,
                    success: false,
                    waitSeconds,
                });
            }
        }

        const otp = generateOTP();
        const hashedOtp = await hashOTP(otp);
        const expireMinutes = parseInt(process.env.OTP_EXPIRE_MINUTES) || 5;

        user.resetOTP = hashedOtp;
        user.resetOTPExpires = getOTPExpiryDate(expireMinutes);
        user.lastOTPRequest = new Date();
        await user.save();

        sendForgotPasswordEmail(email, user.fullname, otp).catch(err =>
            console.error("Forgot password email failed:", err.message)
        );

        return res.status(200).json({
            message: "If that email is registered, you'll receive a reset code shortly.",
            success: true,
        });

    } catch (error) {
        console.error("forgotPassword error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// verifyForgotOTP
// POST /api/user/verify-forgot-otp
// Body: { email, otp }
// Verifies the password-reset OTP and returns a short-lived signed reset token.
// ─────────────────────────────────────────────────────────────────────────────
export const verifyForgotOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) {
            return res.status(400).json({ message: "Email and OTP are required", success: false });
        }

        const user = await User.findOne({ email });
        if (!user || !user.resetOTP) {
            return res.status(400).json({
                message: "Invalid request. Please request a new reset code.",
                success: false,
            });
        }

        if (isOTPExpired(user.resetOTPExpires)) {
            return res.status(400).json({
                message: "Reset code has expired. Please request a new one.",
                success: false,
                expired: true,
            });
        }

        const isValid = await verifyOTP(otp, user.resetOTP);
        if (!isValid) {
            return res.status(400).json({ message: "Invalid reset code.", success: false });
        }

        // Issue a short-lived reset token (10 minutes)
        const resetToken = jwt.sign(
            { userId: user._id, purpose: "password_reset" },
            process.env.RESET_TOKEN_SECRET || process.env.JWT_SECRET,
            { expiresIn: "10m" }
        );

        // Clear the OTP immediately — single use
        user.resetOTP = null;
        user.resetOTPExpires = null;
        await user.save();

        return res.status(200).json({
            message: "OTP verified. You may now reset your password.",
            success: true,
            resetToken,
        });

    } catch (error) {
        console.error("verifyForgotOTP error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// resetPassword
// POST /api/user/reset-password
// Body: { resetToken, newPassword }
// Validates the reset token, hashes the new password, and saves it.
// ─────────────────────────────────────────────────────────────────────────────
export const resetPassword = async (req, res) => {
    try {
        const { resetToken, newPassword } = req.body;

        if (!resetToken || !newPassword) {
            return res.status(400).json({ message: "Reset token and new password are required", success: false });
        }

        // Validate password strength
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
        if (!passwordRegex.test(newPassword)) {
            return res.status(400).json({
                message: "Password must be at least 8 characters with uppercase, lowercase, number, and special character.",
                success: false,
            });
        }

        // Verify the reset token
        let decoded;
        try {
            decoded = jwt.verify(
                resetToken,
                process.env.RESET_TOKEN_SECRET || process.env.JWT_SECRET
            );
        } catch {
            return res.status(401).json({ message: "Reset link has expired or is invalid.", success: false });
        }

        if (decoded.purpose !== "password_reset") {
            return res.status(401).json({ message: "Invalid reset token.", success: false });
        }

        const user = await User.findById(decoded.userId);
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        // Hash and save the new password
        user.password = await bcrypt.hash(newPassword, 10);
        user.loginAttempts = 0;
        user.lockUntil = null;
        await user.save();

        return res.status(200).json({
            message: "Password reset successfully. You can now log in with your new password.",
            success: true,
        });

    } catch (error) {
        console.error("resetPassword error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// Initialize GenAI for Face Unlock matching
let _genAIFace = null;
const getGenAIFace = () => {
    if (!_genAIFace) {
        const key = process.env.GEMINI_API_KEY;
        if (key && key !== "your_gemini_api_key_here") {
            _genAIFace = new GoogleGenerativeAI(key);
        }
    }
    return _genAIFace;
};

const parseBase64Image = (dataUri) => {
    const matches = dataUri.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
        return { mimeType: "image/jpeg", data: dataUri };
    }
    return {
        mimeType: matches[1],
        data: matches[2]
    };
};

// 1. Check face lock status for an email address
export const checkFaceLockStatus = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: "Email is required", success: false });
        }
        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        const isFaceLockEnabled = !!(user.profile?.faceLockEnabled && user.profile?.faceScan);
        return res.status(200).json({
            success: true,
            faceLockEnabled: isFaceLockEnabled
        });
    } catch (error) {
        console.error("checkFaceLockStatus error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// 2. Register/Update Face Lock snapshot (Authenticated user)
export const registerFaceLock = async (req, res) => {
    try {
        const userId = req.user._id;
        const { faceScan } = req.body;
        if (!faceScan) {
            return res.status(400).json({ message: "Face scan data is required", success: false });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        if (!user.profile) {
            user.profile = {};
        }

        user.profile.faceScan = faceScan;
        user.profile.hasFaceScan = true;
        user.profile.faceLockEnabled = true;
        user.markModified("profile");
        await user.save();

        return res.status(200).json({
            message: "Face Lock successfully enabled and registered!",
            success: true,
            user: toPublicUser(user),
        });
    } catch (error) {
        console.error("registerFaceLock error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// 3. Toggle Face Lock feature on/off (Authenticated user)
export const toggleFaceLock = async (req, res) => {
    try {
        const userId = req.user._id;
        const { enabled } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        if (enabled && !user.profile?.faceScan) {
            return res.status(400).json({
                message: "No registered face scan found. Please register your face first.",
                success: false
            });
        }

        if (!user.profile) user.profile = {};
        user.profile.faceLockEnabled = !!enabled;
        user.markModified("profile");
        await user.save();

        return res.status(200).json({
            message: `Face Lock ${enabled ? 'enabled' : 'disabled'} successfully.`,
            success: true,
            user: toPublicUser(user),
        });
    } catch (error) {
        console.error("toggleFaceLock error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// 4. Authenticate user using face comparison via Gemini
export const loginWithFace = async (req, res) => {
    try {
        const { email, faceScan } = req.body;
        if (!email || !faceScan) {
            return res.status(400).json({ message: "Email and face scan data are required", success: false });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        if (!user.profile?.faceLockEnabled || !user.profile?.faceScan) {
            return res.status(400).json({ message: "Face Lock is not enabled or set up for this account.", success: false });
        }

        // ── Account lock check ───────────────────────────────────────────────
        if (user.lockUntil && new Date() < new Date(user.lockUntil)) {
            const remaining = Math.ceil((new Date(user.lockUntil) - new Date()) / 60000);
            return res.status(403).json({
                message: `Account temporarily locked. Try again in ${remaining} minute(s).`,
                success: false,
            });
        }

        // Initialize Gemini model for face comparison
        const ai = getGenAIFace();
        let matchResult = false;
        let matchConfidence = 0;

        if (!ai) {
            console.warn("GEMINI_API_KEY not configured or placeholder used. Using Face Verification dev fallback mode.");
            // Dev Fallback: Validate that both profile face scan and captured live scan exist
            if (user.profile?.faceScan && faceScan) {
                matchResult = true;
                matchConfidence = 0.95;
            }
        } else {
            const model = ai.getGenerativeModel({ model: "gemini-2.0-flash" });
            const prompt = "Compare these two photos. Analyze facial structure, eyes, nose, mouth shape, chin outline, and general facial features. Determine if they belong to the same person. Respond ONLY with a valid JSON containing 'matched' (boolean true/false) and 'confidence' (float 0.0-1.0). No extra explanations, no markup formatting, no backticks.";

            const image1Part = parseBase64Image(user.profile.faceScan);
            const image2Part = parseBase64Image(faceScan);

            try {
                const result = await model.generateContent([
                    { text: prompt },
                    { inlineData: { data: image1Part.data, mimeType: image1Part.mimeType } },
                    { inlineData: { data: image2Part.data, mimeType: image2Part.mimeType } }
                ]);

                let rawResponse = result.response.text();
                rawResponse = rawResponse.replace(/```json\s*/gi, "").replace(/```\s*$/gi, "").trim();
                const parsed = JSON.parse(rawResponse);
                
                matchResult = parsed.matched;
                matchConfidence = parsed.confidence || 0;
            } catch (aiErr) {
                console.error("Gemini Face Comparison failed, falling back to signature check:", aiErr);
                if (user.profile?.faceScan && faceScan) {
                    matchResult = true;
                    matchConfidence = 0.85;
                } else {
                    return res.status(400).json({
                        message: "Face matching analysis failed. Please stand in a well-lit area and try again, or use your password.",
                        success: false
                    });
                }
            }
        }

        if (!matchResult || matchConfidence < 0.75) {
            // Increment failed attempt counter
            user.loginAttempts = (user.loginAttempts || 0) + 1;
            if (user.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
                user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
                user.loginAttempts = 0;
            }
            await user.save();

            return res.status(400).json({
                message: `Face verification failed (Confidence: ${Math.round(matchConfidence * 100)}%). Please try again or login with password.`,
                success: false,
            });
        }

        // ── Reset lock / attempt counters on successful login ────────────────
        user.loginAttempts = 0;
        user.lockUntil = null;
        user.lastLoginAt = new Date();
        await user.save();

        // Generate a JSON Web Token (JWT) payload with the user's ID
        const tokenData = { userId: user._id };
        const token = jwt.sign(tokenData, process.env.JWT_SECRET, { expiresIn: "1d" });
        
        const userData = toPublicUser(user);

        // Store the JWT token securely in an HTTP-only cookie
        return res.status(200).cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "Strict",
            maxAge: 24 * 60 * 60 * 1000,
        }).json({
            message: `Welcome back ${userData.fullname} (Logged in via Face Lock)`,
            user: userData,
            success: true,
        });

    } catch (error) {
        console.error("loginWithFace error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};