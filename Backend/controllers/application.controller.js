import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";
import { assertApplicationJobOwner, assertJobOwner } from "../utils/ownership.js";
export const applyJob = async (req, res) => {
    try {
        const userId = req.user._id;
        const jobId = req.params.id;
        if(!jobId) {
            return res.status(400).json({
                message: "Invalid job Id",
                success: false
            });
        }
        // check if the user has already applied for this job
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

        // check if the job exists or not
        const job = await Job.findById(jobId);
        if(!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false
            });
        }

        // Creat a new application
        const application = new Application({
            job: jobId,
            applicant: userId,
        });
        await application.save();
        job.applications.push(application._id);
        await job.save();

        return res.status(201).json({
            message: "Application  submitted",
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

// Applied job// status pending,accepted,rejected
export const getAppliedJob = async (req, res) => {
    try {
        const userId = req.user._id;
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
// applicant find
export const getApplicants = async (req, res) => {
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

        const job = await Job.findById(jobId).populate({
            path: "company",
        });

        if(!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false
            });
        }

        const applications = await Application.find({ job: jobId })
            .sort({ createdAt: -1 })
            .populate({
                path: "applicant",
            });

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
// update status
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

        const ownerCheck = await assertApplicationJobOwner(applicationId, userId);
        if (!ownerCheck.ok) {
            return res.status(ownerCheck.status).json({
                message: ownerCheck.message,
                success: false,
            });
        }

        const application = ownerCheck.application;
        // update the status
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
