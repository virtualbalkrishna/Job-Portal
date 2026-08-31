import { Job } from "../models/job.model.js";
import { Application } from "../models/application.model.js";
import { Company } from "../models/company.model.js";
import { User } from "../models/user.model.js";
import { TokenTransaction } from "../models/tokenTransaction.model.js";
import { assertCompanyOwner, assertJobOwner } from "../utils/ownership.js";

// ======================================
// Job Management Controllers
// ======================================

/**
 * Controller for recruiters to post a new job.
 * 
 * What it does: Validates input fields, verifies company ownership, and creates a new Job document in the database.
 * Parameters: req (Express Request containing job details in body), res (Express Response)
 * Return value: JSON response with success status, message, and the newly created job.
 * Why it exists: Allows authenticated recruiters to list new job openings for their verified companies.
 */
export const postJob = async (req, res) => {
    try {
        // Step 1: Extract all necessary job details from the request body
        const { 
            title,
            description,
            requirements,
            location,
            salary,
            jobType,
            position,
            companyId,
            experience
        } = req.body;
        
        // Step 2: Get the authenticated user's ID from the request object (set by authentication middleware)
        const userId = req.user._id;

        // Step 3: Validate that all required fields are provided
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

        // Step 4: Ensure the current user actually owns the company they are trying to post a job for
        const companyCheck = await assertCompanyOwner(companyId, userId);
        if (!companyCheck.ok) {
            return res.status(companyCheck.status).json({
                message: companyCheck.message,
                success: false,
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        const cost = 10;
        let isFreeUsage = false;

        // Apply token deduction to recruiters
        if (user.role === "recruiter") {
            if (user.freeUsageCount < 3) {
                user.freeUsageCount += 1;
                isFreeUsage = true;
            } else {
                if (user.tokens < cost) {
                    return res.status(400).json({
                        message: `Insufficient tokens. You need ${cost} tokens to post a job, but you have ${user.tokens}.`,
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
                planName: "Post Job",
                tokens: cost,
                paymentMethod: "Deduction",
                status: "approved",
                type: "consume",
                description: isFreeUsage 
                    ? `Posted job "${title}" (Free Action)` 
                    : `Posted job "${title}" (Used ${cost} tokens)`
            });
        }

        // Step 5: Construct and save the new Job document
        const job = await Job.create({
            title,
            description,
            requirements: requirements.split(",").map((req) => req.trim()), // split comma separated list to array
            location,
            salary: Number(salary),
            jobType,
            position: Number(position),
            company: companyId,
            experienceLevel: experience,
            created_by: userId,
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

        // Step 6: Return a successful response with the created job data
        return res.status(201).json({
            message: isFreeUsage
                ? `New job posted successfully. Remaining free trials: ${3 - user.freeUsageCount}`
                : "New job posted successfully",
            job,
            user: userData,
            success: true
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
            success: false,
        });
    }
};

/**
 * Controller to fetch all jobs without any filters (Admin purpose).
 * 
 * What it does: Retrieves all jobs available in the database.
 * Parameters: req (Express Request), res (Express Response)
 * Return value: JSON response containing the array of jobs.
 * Why it exists: To allow administrators or specific internal processes to view every job without restrictions.
 */
export const getAllJob = async (req, res) => {
    try {
        // Step 1: Query the database for all jobs
        const jobs = await Job.find();
        
        // Step 2: Return the fetched jobs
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

/**
 * Controller for job seekers to fetch all jobs, with optional keyword filtering.
 * 
 * What it does: Searches jobs by a provided keyword matching title, description, location, etc.
 * Parameters: req (Express Request containing query param 'keyword'), res (Express Response)
 * Return value: JSON response containing the filtered array of jobs with company details populated.
 * Why it exists: Powers the job search functionality on the frontend for students/job seekers.
 */
export const getAllJobs = async (req, res) => {
    try {
        // Step 1: Retrieve the keyword from query parameters (default to empty string if not provided)
        const rawKeyword = req.query.keyword || "";
        // Escape special characters in keyword so it doesn't break regex (e.g. for C++, C#)
        const keyword = rawKeyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        
        // Step 2: Find all companies whose names match the keyword (case-insensitive)
        const matchingCompanies = await Company.find({
            name: { $regex: keyword, $options: "i" }
        }).select("_id");
        
        // Extract just the ObjectIds of the matching companies
        const companyIds = matchingCompanies.map(company => company._id);

        // Step 3: Construct the search query object
        // The $or operator ensures the job is returned if the keyword matches ANY of these fields
        const query = {
            $or: [
                { title: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } },
                { requirements: { $regex: keyword, $options: "i" } },
                { location: { $regex: keyword, $options: "i" } },
                { jobType: { $regex: keyword, $options: "i" } },
                { position: { $regex: keyword, $options: "i" } },
                { company: { $in: companyIds } } // Also match if the job belongs to a matching company
            ]
        };
        
        // Step 4: Execute the query, populate the 'company' reference, and sort by newest first
        const jobs = await Job.find(query).populate({
            path:"company",
        }).sort({createdAt: -1});
        
        if (!jobs) {
            return res.status(404).json({
                message: "No jobs found",
                success: false
            });
        }
        
        // Step 5: Return the successfully found jobs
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

/**
 * Controller to fetch details of a specific job by its ID.
 * 
 * What it does: Retrieves a single job document and populates its associated applications, company, and creator details.
 * Parameters: req (Express Request containing job ID in params), res (Express Response)
 * Return value: JSON response containing the detailed job object.
 * Why it exists: Used to display the detailed view of a job when a user clicks on it.
 */
export const getJobById = async (req, res) => {
    try {
        // Step 1: Extract the job ID from the URL parameters
        const jobId = req.params.id;
        
        // Step 2: Query the job by ID and populate nested relationships for a complete data picture
        const job = await Job.findById(jobId)
            .populate({ path: "applications" }) // Populate users who applied
            .populate({ path: "company" })      // Populate the company offering the job
            .populate({
                path: "created_by",             // Populate details of the recruiter who posted it
                select: "fullname email phoneNumber role profile.bio profile.profilePhoto",
            });
            
        // Step 3: Handle the case where the job does not exist
        if (!job) {
            return res.status(404).json({
                message: "No job found",
                success: false
            });
        }
        
        // Step 4: Return the populated job data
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

/**
 * Controller for recruiters to update the details of a specific job they posted.
 * 
 * What it does: Validates input, checks authorization, and updates the job document.
 * Parameters: req (Express Request containing job ID in params and updated data in body), res (Express Response)
 * Return value: JSON response with the updated job document.
 * Why it exists: Allows recruiters to edit existing job postings.
 */
export const updateJob = async (req, res) => {
    try {
        const jobId = req.params.id;
        const userId = req.user._id;
        
        // Step 1: Destructure updated fields from the request body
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

        // Step 2: Validate that no required fields are left blank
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

        // Step 3: Ensure the current user is the creator of this job
        const jobCheck = await assertJobOwner(jobId, userId);
        if (!jobCheck.ok) {
            return res.status(jobCheck.status).json({
                message: jobCheck.message,
                success: false,
            });
        }

        // Step 4: Ensure the current user still owns the company associated with the job
        const companyCheck = await assertCompanyOwner(companyId, userId);
        if (!companyCheck.ok) {
            return res.status(companyCheck.status).json({
                message: companyCheck.message,
                success: false,
            });
        }

        // Step 5: Perform the update operation in the database
        const job = await Job.findByIdAndUpdate(
            jobId,
            {
                title,
                description,
                // Handle requirements whether passed as an array or a comma-separated string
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
            { new: true } // Return the newly updated document instead of the old one
        ).populate({ path: "company", select: "name" });

        if (!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false,
            });
        }

        // Step 6: Return success response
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

/**
 * Controller for recruiters to fetch a specific job they posted by its ID.
 * 
 * What it does: Verifies ownership before returning the requested job document.
 * Parameters: req (Express Request containing job ID), res (Express Response)
 * Return value: JSON response containing the job.
 * Why it exists: Used on the admin/recruiter dashboard to view details of their own postings.
 */
export const getAdminJobById = async (req, res) => {
    try {
        const jobId = req.params.id;
        const userId = req.user._id;

        // Step 1: Security check to ensure the recruiter actually owns this job
        const jobCheck = await assertJobOwner(jobId, userId);
        if (!jobCheck.ok) {
            return res.status(jobCheck.status).json({
                message: jobCheck.message,
                success: false,
            });
        }

        // Step 2: Fetch the job and populate the associated company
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

/**
 * Controller for recruiters to fetch all the jobs they have created.
 * 
 * What it does: Retrieves all jobs created by the logged-in recruiter and calculates total applicant counts for each.
 * Parameters: req (Express Request), res (Express Response)
 * Return value: JSON response with an array of jobs, each containing an 'applicantCount'.
 * Why it exists: Populates the recruiter dashboard's job table with summary statistics.
 */
export const getAdminJobs = async (req, res) => {
    try {
        const adminId = req.user._id;

        // Step 1: Find all jobs where 'created_by' matches the logged-in recruiter's ID
        // .lean() is used for performance to return plain JavaScript objects instead of Mongoose documents
        const jobs = await Job.find({ created_by: adminId })
            .populate({
                path: "company",
            })
            .sort({ createdAt: -1 })
            .lean();

        // Step 2: Extract an array of Job IDs to query applications
        const jobIds = jobs.map((job) => job._id);
        
        // Step 3: Perform an aggregation query on the Application collection to count applicants per job
        const applicantCounts = jobIds.length
            ? await Application.aggregate([
                  { $match: { job: { $in: jobIds } } }, // Only look at applications for these specific jobs
                  { $group: { _id: "$job", applicantCount: { $sum: 1 } } }, // Group by job ID and sum counts
              ])
            : [];

        // Step 4: Convert the aggregation result array into a key-value map for quick lookup O(1)
        const countByJobId = applicantCounts.reduce((acc, item) => {
            acc[item._id.toString()] = item.applicantCount;
            return acc;
        }, {});

        // Step 5: Merge the applicant count into the respective job objects
        const jobsWithApplicantCount = jobs.map((job) => ({
            ...job,
            applicantCount: countByJobId[job._id.toString()] || 0,
        }));

        // Step 6: Return the enriched jobs array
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
