import { Job } from "../models/job.model.js";
import { Application } from "../models/application.model.js";
import { assertCompanyOwner, assertJobOwner } from "../utils/ownership.js";

// Admin job posting
export const postJob = async (req, res) => {
    try {
        const { title,
            description,
            requirements,
            location,
            salary,
            jobType,
            position,
            companyId,
            experience
        } = req.body;
        const userId = req.user._id;
        if (
            !title ||
            !description ||
            !requirements ||
            !location ||
            !salary ||
            !jobType ||
            !position ||
            !companyId ||
            !experience
        ) {
            return res.status(400).json({
                message: "All fields are required",
                success: false,
            });
        }

        const companyCheck = await assertCompanyOwner(companyId, userId);
        if (!companyCheck.ok) {
            return res.status(companyCheck.status).json({
                message: companyCheck.message,
                success: false,
            });
        }

        const job = await Job.create({
            title,
            description,
            requirements: requirements.split(","),
            location,
            salary: String(salary),
            jobType,
            position,
            company: companyId,
            experience: experience,
            created_by: userId,

        });
        return res.status(201).json({
            message: "Job created successfully",
            job,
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

export const getAllJob = async (req, res) => {
    try {
        const jobs = await Job.find();
        return res.status(200).json({
            message: "Jobs fetched successfully",
            jobs,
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
// users

export const getAllJobs = async (req, res) => {
    try {
        const keyword = req.query.keyword || "";
        const query = {
            $or: [
                { title: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } },
                { requirements: { $regex: keyword, $options: "i" } },
                { location: { $regex: keyword, $options: "i" } },
                { jobType: { $regex: keyword, $options: "i" } },
                { position: { $regex: keyword, $options: "i" } },
            ]
        };
        const jobs = await Job.find(query).populate({
            path:"company",
        }).sort({createdAt: -1});
        if (!jobs) {
            return res.status(404).json({
                message: "No jobs found",
                success: false
            });
        }
        return res.status(200).json({
            message: "Jobs found",
            jobs,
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

// for user

export const getJobById = async (req, res) => {
    try {
        const jobId = req.params.id;
        const job = await Job.findById(jobId)
            .populate({ path: "applications" })
            .populate({ path: "company" })
            .populate({
                path: "created_by",
                select: "fullname email phoneNumber role profile.bio profile.profilePhoto",
            });
        if (!job) {
            return res.status(404).json({
                message: "No job found",
                success: false
            });
        }
        return res.status(200).json({
            message: "Job found",
            job,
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

export const updateJob = async (req, res) => {
    try {
        const jobId = req.params.id;
        const userId = req.user._id;
        const {
            title,
            description,
            requirements,
            location,
            salary,
            jobType,
            position,
            companyId,
            experience,
        } = req.body;

        if (
            !title ||
            !description ||
            !requirements ||
            !location ||
            !salary ||
            !jobType ||
            position === undefined ||
            position === null ||
            position === "" ||
            !companyId ||
            experience === undefined ||
            experience === null ||
            experience === ""
        ) {
            return res.status(400).json({
                message: "All fields are required",
                success: false,
            });
        }

        const jobCheck = await assertJobOwner(jobId, userId);
        if (!jobCheck.ok) {
            return res.status(jobCheck.status).json({
                message: jobCheck.message,
                success: false,
            });
        }

        const companyCheck = await assertCompanyOwner(companyId, userId);
        if (!companyCheck.ok) {
            return res.status(companyCheck.status).json({
                message: companyCheck.message,
                success: false,
            });
        }

        const job = await Job.findByIdAndUpdate(
            jobId,
            {
                title,
                description,
                requirements: Array.isArray(requirements)
                    ? requirements
                    : String(requirements).split(","),
                location,
                salary: String(salary),
                jobType,
                position: String(position),
                company: companyId,
                experience: Number(experience),
            },
            { new: true }
        ).populate({ path: "company", select: "name" });

        if (!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false,
            });
        }

        return res.status(200).json({
            message: "Job updated successfully",
            job,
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

export const getAdminJobById = async (req, res) => {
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

        const job = await Job.findById(jobId).populate({ path: "company" });
        return res.status(200).json({
            message: "Job found",
            job,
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

// Admin jobs — only jobs created by the logged-in recruiter
export const getAdminJobs = async (req, res) => {
    try {
        const adminId = req.user._id;

        const jobs = await Job.find({ created_by: adminId })
            .populate({
                path: "company",
            })
            .sort({ createdAt: -1 })
            .lean();

        const jobIds = jobs.map((job) => job._id);
        const applicantCounts = jobIds.length
            ? await Application.aggregate([
                  { $match: { job: { $in: jobIds } } },
                  { $group: { _id: "$job", applicantCount: { $sum: 1 } } },
              ])
            : [];

        const countByJobId = applicantCounts.reduce((acc, item) => {
            acc[item._id.toString()] = item.applicantCount;
            return acc;
        }, {});

        const jobsWithApplicantCount = jobs.map((job) => ({
            ...job,
            applicantCount: countByJobId[job._id.toString()] || 0,
        }));

        return res.status(200).json({
            message: "Jobs found",
            jobs: jobsWithApplicantCount,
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
