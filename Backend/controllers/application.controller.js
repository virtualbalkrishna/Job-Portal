import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";
import { assertApplicationJobOwner, assertJobOwner } from "../utils/ownership.js";
import { analyzeCandidateMatch } from "../services/recruiterAnalysis.service.js";
import ResumeAnalysis from "../models/resumeAnalysis.model.js";
import { User } from "../models/user.model.js";
import { TokenTransaction } from "../models/tokenTransaction.model.js";

// Controller for a user to apply for a job
export const applyJob = async (req, res) => {
    try {
        const userId = req.user._id; // Get logged in user's ID
        const jobId = req.params.id; // Get job ID from the route parameters
        if(!jobId) {
            return res.status(400).json({
                message: "Invalid job Id",
                success: false
            });
        }
        // Check if the user has already applied for this exact job to prevent duplicates
        const existingApplication = await Application.findOne({
            job: jobId,
            applicant: userId
        });
        if(existingApplication) {
            return res.status(400).json({
                message: "You have already applied for this job",
                success: false
            });
        } 

        // Check if the job actually exists in the database before allowing an application
        const job = await Job.findById(jobId);
        if(!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false
            });
        }

        // --- Token check & deduction ---
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        if (user.role === "student") {
            const hasResume = !!(user.profile?.resume || user.profile?.resumeOriginalName);
            const hasSkills = !!(user.profile?.skills && user.profile.skills.length > 0 && user.profile.skills.some(s => s && s.trim().length > 0));
            
            if (!hasResume || !hasSkills) {
                let msg = "Please complete your profile before applying. ";
                if (!hasResume && !hasSkills) {
                    msg += "You must upload a resume and add at least one skill in your profile page.";
                } else if (!hasResume) {
                    msg += "You must upload a resume in your profile page.";
                } else {
                    msg += "You must add at least one skill in your profile page.";
                }
                return res.status(400).json({
                    message: msg,
                    success: false,
                    requiresProfileCompletion: true
                });
            }

            if (user.freeUsageCount < 3) {
                user.freeUsageCount += 1;
                await user.save();
            } else {
                const cost = 5;
                if (user.tokens < cost) {
                    return res.status(400).json({
                        message: `Insufficient tokens. You need ${cost} tokens to apply for a job, but you only have ${user.tokens}.`,
                        success: false,
                        requiresTokens: true
                    });
                }
                user.tokens -= cost;
                await user.save();

                // Log token consumption
                await TokenTransaction.create({
                    userId,
                    planName: "Job Application",
                    tokens: cost,
                    paymentMethod: "Deduction",
                    status: "approved",
                    type: "consume",
                    description: `Applied for Job: ${job.title || "Job"}`
                });
            }
        }

        // Create a new application record linking the job and the applicant
        const application = new Application({
            job: jobId,
            applicant: userId,
        });
        await application.save();

        // Add the new application's ID to the job's list of applications
        job.applications.push(application._id);
        await job.save();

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
            message: "Application submitted successfully",
            user: userData,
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

// Controller to get all jobs that the currently logged-in user has applied to
export const getAppliedJob = async (req, res) => {
    try {
        const userId = req.user._id;
        // Find all applications by this user, sort by newest, and populate job & company details
        const applications = await Application.find({
            applicant: userId
        }).sort({createdAt: -1}).populate({
            path:"job",
            options:{ sort: {createdAt: -1} },
            populate:{
                path:"company",
                options:{ sort: {createdAt: -1} },
            }
        });
        if(!applications) {
            return res.status(404).json({
                message: "No applications found",
                success: false
            });
        }

        return res.status(200).json({
            message: "Applications found",
            applications,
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

// Controller for a recruiter to get all applicants for a specific job they posted
export const getApplicants = async (req, res) => {
    try {
        const jobId = req.params.id;
        const userId = req.user._id;

        // Security check: ensure the recruiter requesting the applicants actually owns the job
        const jobCheck = await assertJobOwner(jobId, userId);
        if (!jobCheck.ok) {
            return res.status(jobCheck.status).json({
                message: jobCheck.message,
                success: false,
            });
        }

        // Fetch the job details
        const job = await Job.findById(jobId).populate({
            path: "company",
        });

        if(!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false
            });
        }

        // Fetch all applications for this job and populate the applicant's user details
        const applications = await Application.find({ job: jobId })
            .sort({ createdAt: -1 })
            .populate({
                path: "applicant",
            });

        // Attach the populated applications back to the job object to send to the client
        const jobData = job.toObject();
        jobData.applications = applications;

        return res.status(200).json({
            message: "Job found",
            job: jobData,
            success: true
        });

    }
    catch(error){
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
}

// Controller for recruiters to update the status of an application (e.g., pending, accepted, rejected)
export const updateStatus = async (req,res) => {
    try {
        const {status} = req.body;
        const applicationId = req.params.id;
        const userId = req.user._id;

        if(!status){
            return res.status(400).json({
                message: "Invalid status",
                success: false
            });
        }

        // Security check: ensure the recruiter updating the status actually owns the job the application is for
        const ownerCheck = await assertApplicationJobOwner(applicationId, userId);
        if (!ownerCheck.ok) {
            return res.status(ownerCheck.status).json({
                message: ownerCheck.message,
                success: false,
            });
        }

        const application = ownerCheck.application;
        // Update the application status to the new value (lowercased for consistency)
        application.status = status.toLowerCase();
        await application.save();
        
        return res.status(200).json({
            message: "Application status updated successfully",
            application,
            success: true
        });
        
    }
    catch(error){
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
}

// Controller to run AI analysis on a single applicant against their applied job
export const analyzeApplicant = async (req, res) => {
    try {
        const applicationId = req.params.id;
        const userId = req.user._id;

        const ownerCheck = await assertApplicationJobOwner(applicationId, userId);
        if (!ownerCheck.ok) {
            return res.status(ownerCheck.status).json({
                message: ownerCheck.message,
                success: false,
            });
        }

        const application = ownerCheck.application;
        const job = ownerCheck.job;

        await application.populate("applicant");

        const analysis = await analyzeCandidateMatch(application.applicant, job);

        application.aiAnalysis = {
            matchScore: analysis.matchScore,
            recommendation: analysis.recommendation,
            recommendationReason: analysis.recommendationReason,
            skillMatch: analysis.skillMatch,
            experienceMatch: analysis.experienceMatch,
            educationMatch: analysis.educationMatch,
            matchedSkills: analysis.matchedSkills,
            missingSkills: analysis.missingSkills,
            analyzedAt: new Date(),
        };
        await application.save();

        // Also fetch the candidate's latest resume ATS analysis if available
        const resumeAnalysis = await ResumeAnalysis.findOne({
            userId: application.applicant._id,
            status: "completed",
        }).sort({ createdAt: -1 }).lean();

        return res.status(200).json({
            message: "Analysis completed",
            analysis: application.aiAnalysis,
            resumeAnalysis: resumeAnalysis || null,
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

// Controller to run AI analysis on all applicants for a specific job
export const analyzeAllApplicants = async (req, res) => {
    try {
        const jobId = req.params.id;
        const userId = req.user._id;

        const jobCheck = await assertJobOwner(jobId, userId);
        if (!jobCheck.ok) {
            return res.status(jobCheck.status).json({
                message: jobCheck.message,
                success: false,
            });
        }

        const applications = await Application.find({ job: jobId }).populate("applicant");
        const results = [];

        for (const application of applications) {
            const analysis = await analyzeCandidateMatch(application.applicant, jobCheck.job);
            application.aiAnalysis = {
                matchScore: analysis.matchScore,
                recommendation: analysis.recommendation,
                recommendationReason: analysis.recommendationReason,
                skillMatch: analysis.skillMatch,
                experienceMatch: analysis.experienceMatch,
                educationMatch: analysis.educationMatch,
                matchedSkills: analysis.matchedSkills,
                missingSkills: analysis.missingSkills,
                analyzedAt: new Date(),
            };
            await application.save();
            results.push({ applicationId: application._id, applicant: application.applicant, ...analysis });
        }

        return res.status(200).json({
            message: `Analysis completed for ${results.length} applicants`,
            results,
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
