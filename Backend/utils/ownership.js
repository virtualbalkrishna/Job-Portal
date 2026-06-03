import mongoose from "mongoose";
import { Company } from "../models/company.model.js";
import { Job } from "../models/job.model.js";
import { Application } from "../models/application.model.js";

const sameUser = (a, b) => String(a) === String(b);

export const assertCompanyOwner = async (companyId, userId) => {
    if (!mongoose.Types.ObjectId.isValid(companyId)) {
        return { ok: false, status: 400, message: "Invalid company id format" };
    }

    const company = await Company.findById(companyId);
    if (!company) {
        return { ok: false, status: 404, message: "Company not found" };
    }

    if (!sameUser(company.userId, userId)) {
        return {
            ok: false,
            status: 403,
            message: "You are not allowed to access this company",
        };
    }

    return { ok: true, company };
};

export const assertJobOwner = async (jobId, userId) => {
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
        return { ok: false, status: 400, message: "Invalid job id format" };
    }

    const job = await Job.findById(jobId);
    if (!job) {
        return { ok: false, status: 404, message: "Job not found" };
    }

    if (!sameUser(job.created_by, userId)) {
        return {
            ok: false,
            status: 403,
            message: "You are not allowed to access this job",
        };
    }

    return { ok: true, job };
};

export const assertApplicationJobOwner = async (applicationId, userId) => {
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
        return { ok: false, status: 400, message: "Invalid application id format" };
    }

    const application = await Application.findById(applicationId);
    if (!application) {
        return { ok: false, status: 404, message: "Application not found" };
    }

    const jobCheck = await assertJobOwner(application.job, userId);
    if (!jobCheck.ok) {
        return jobCheck;
    }

    return { ok: true, application, job: jobCheck.job };
};
