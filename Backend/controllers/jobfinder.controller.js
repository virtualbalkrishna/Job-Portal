import axios from "axios";
import { User } from "../models/user.model.js";
import { Job } from "../models/job.model.js";
import { TokenTransaction } from "../models/tokenTransaction.model.js";
import { JobSearchHistory } from "../models/jobSearchHistory.model.js";
import { SavedExternalProfiles } from "../models/savedExternalProfiles.model.js";

const AI_JOB_SEARCH_COST = parseInt(process.env.AI_JOB_SEARCH_COST) || 5;

// Helper: Smart multi-criteria match score algorithm
const computeMatch = (jobText, jobTitle = "", skills = [], reqLocation = "", reqExp = "", reqJobType = "") => {
    let matchedSkills = [];
    const text = (jobText || "").toLowerCase();

    // 1. Skill Matching
    let skillScore = 0.5;
    if (skills && skills.length > 0) {
        let matchedCount = 0;
        for (const s of skills) {
            const t = s.trim().toLowerCase();
            if (!t) continue;
            if (text.includes(t)) {
                matchedCount++;
                matchedSkills.push(s.trim());
            }
        }
        skillScore = matchedCount / Math.max(1, skills.length);
    }

    // 2. Location Matching
    let locationMatch = false;
    if (reqLocation && reqLocation.trim()) {
        const loc = reqLocation.trim().toLowerCase();
        if (text.includes(loc) || (loc.includes("remote") && text.includes("remote"))) {
            locationMatch = true;
        }
    }

    // 3. Job Type Matching
    let typeMatch = false;
    if (reqJobType && reqJobType !== "any" && reqJobType.trim()) {
        if (text.includes(reqJobType.trim().toLowerCase())) {
            typeMatch = true;
        }
    }

    // 4. Experience Level Matching
    let expMatch = false;
    if (reqExp && reqExp !== "any" && reqExp.trim()) {
        if (text.includes(reqExp.trim().toLowerCase())) {
            expMatch = true;
        }
    }

    // Calculate composite match score
    let baseScore = skillScore * 0.5 + 0.35;
    if (locationMatch) baseScore += 0.10;
    if (typeMatch) baseScore += 0.05;
    if (expMatch) baseScore += 0.05;

    let finalScore = Math.min(0.99, Math.max(0.30, baseScore));

    const whyParts = [];
    if (matchedSkills.length > 0) {
        whyParts.push(`Skills matched: ${matchedSkills.join(", ")}`);
    } else {
        whyParts.push("Matched based on core title & role responsibilities");
    }
    if (locationMatch) whyParts.push(`Location matches '${reqLocation}'`);
    if (typeMatch) whyParts.push(`Job type matches '${reqJobType}'`);
    if (expMatch) whyParts.push(`Experience fits '${reqExp}' level`);

    return {
        score: Math.round(finalScore * 100) / 100,
        why: whyParts.join(". ") + "."
    };
};

// POST /api/jobfinder/search
export const searchJobs = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found", success: false });
        if (user.role !== "student") return res.status(403).json({ message: "Only students can use AI Job Finder", success: false });

        const { title, skills, location, experienceLevel, jobTypePreference, linkedin, github, portfolio } = req.body;
        if (!title || !title.trim()) {
            return res.status(400).json({ message: "Job title is required", success: false });
        }

        const cost = AI_JOB_SEARCH_COST;

        // Ensure user has tokens initialized
        if (user.tokens === undefined || user.tokens === null) {
            user.tokens = 2000;
        }

        if (user.tokens < cost) {
            return res.status(400).json({
                message: `Insufficient tokens (requires ${cost} tokens). Please buy more tokens.`,
                success: false,
                requiresTokens: true
            });
        }

        // Deduct tokens safely
        user.tokens -= cost;
        await user.save();

        // Record token consumption transaction
        try {
            await TokenTransaction.create({
                userId,
                planName: "AI Job Finder",
                tokens: cost,
                amount: 0,
                paymentMethod: "Deduction",
                status: "approved",
                transactionId: `AIJF-${Date.now()}`,
                type: "consume",
                description: `AI Job Finder search for '${title}'`
            });
        } catch (txErr) {
            console.warn("TokenTransaction logging failed (non-critical):", txErr.message);
        }

        const skillList = skills ? skills.split(",").map(s => s.trim()).filter(Boolean) : [];
        const results = [];
        const searchTitle = title.toLowerCase().trim();

        // 1. Search Local Jobs in MongoDB database
        try {
            const localJobs = await Job.find({}).populate("company");
            
            for (const j of localJobs) {
                const companyName = j.company?.name || "Partner Employer";
                const jTitle = j.title || "";
                const reqs = Array.isArray(j.requirements) ? j.requirements.join(" ") : (j.requirements || "");
                const combinedText = `${jTitle} ${companyName} ${j.description || ""} ${j.location || ""} ${reqs}`;
                
                const titleMatch = jTitle.toLowerCase().includes(searchTitle) || 
                                  searchTitle.split(" ").some(w => w.length > 2 && jTitle.toLowerCase().includes(w));
                const { score, why } = computeMatch(combinedText, jTitle, skillList, location, experienceLevel, jobTypePreference);

                let finalScore = score;
                if (titleMatch) {
                    finalScore = Math.max(0.85, score + 0.15);
                }
                finalScore = Math.min(0.99, finalScore);

                if (titleMatch || finalScore >= 0.40) {
                    results.push({
                        title: jTitle,
                        company: companyName,
                        location: j.location || "Nepal",
                        jobType: j.jobType || "Full-time",
                        source: "Balay Job Portal (Local)",
                        url: `/description/${j._id}`,
                        aiMatchScore: Math.round(finalScore * 100) / 100,
                        whyMatches: titleMatch ? `Direct role match for '${jTitle}'. ${why}` : why
                    });
                }
            }
        } catch (dbErr) {
            console.error("Local database job search error:", dbErr.message);
        }

        // 2. Search Remotive Remote Jobs API using keyword
        try {
            const searchKeyword = title.trim().split(" ")[0] || title.trim();
            const rem = await axios.get("https://remotive.com/api/remote-jobs", { 
                params: { search: searchKeyword },
                timeout: 6000 
            });
            const jobs = rem.data.jobs || [];
            
            for (const j of jobs.slice(0, 35)) {
                const jTitle = j.title || "";
                const combinedText = `${jTitle} ${j.company_name || ""} ${j.description || ""} ${j.candidate_required_location || ""}`;
                const titleMatch = jTitle.toLowerCase().includes(searchTitle) || 
                                  searchTitle.split(" ").some(w => w.length > 2 && jTitle.toLowerCase().includes(w));
                const { score, why } = computeMatch(combinedText, jTitle, skillList, location, experienceLevel, jobTypePreference);
                
                let finalScore = score;
                if (titleMatch) {
                    finalScore = Math.max(0.82, score + 0.12);
                }
                finalScore = Math.min(0.99, finalScore);

                if (titleMatch || finalScore >= 0.45) {
                    results.push({
                        title: jTitle,
                        company: j.company_name || "Global Tech",
                        location: j.candidate_required_location || "Remote",
                        jobType: j.job_type || "Remote",
                        source: "Remotive (Global)",
                        url: j.url,
                        aiMatchScore: Math.round(finalScore * 100) / 100,
                        whyMatches: titleMatch ? `Title match for '${title}'. ${why}` : why
                    });
                }
            }
        } catch (apiErr) {
            console.warn("Remotive API fetch warning (continuing with available results):", apiErr.message);
        }

        // 3. Add LinkedIn & SEEK Jobs Network entries
        const linkedInKeywords = encodeURIComponent([title, location].filter(Boolean).join(" "));
        results.push({
            title: `${title} - Live Hiring Feed`,
            company: "LinkedIn Jobs Network",
            location: location || "Global / Remote",
            jobType: jobTypePreference || "Full-time / Remote",
            source: "LinkedIn Jobs",
            url: `https://www.linkedin.com/jobs/search/?keywords=${linkedInKeywords}`,
            aiMatchScore: 0.95,
            whyMatches: `Real-time LinkedIn job feed matching '${title}'${location ? ` in ${location}` : ''}.`
        });

        const seekKeywords = encodeURIComponent([title, location].filter(Boolean).join(" "));
        results.push({
            title: `${title} - Regional Hiring Feed`,
            company: "SEEK Jobs Network",
            location: location || "Global",
            jobType: jobTypePreference || "Full-time",
            source: "SEEK Jobs",
            url: `https://www.seek.com.au/jobs?keywords=${seekKeywords}`,
            aiMatchScore: 0.89,
            whyMatches: `Verified job search listings for '${title}' on SEEK.`
        });

        // Sort results by AI Match Score descending
        results.sort((a, b) => b.aiMatchScore - a.aiMatchScore);

        // Record Search History safely
        let historyId = null;
        try {
            const querySummary = [title, skills, location].filter(Boolean).join(" ");
            const history = await JobSearchHistory.create({
                userId,
                tokensSpent: cost,
                searchQuery: querySummary,
                searchInputs: { title, skills, location, experienceLevel, jobTypePreference, linkedin, github, portfolio },
                numResults: results.length,
                results: results.slice(0, 50).map(r => ({
                    title: r.title,
                    company: r.company,
                    location: r.location,
                    jobType: r.jobType,
                    source: r.source,
                    url: r.url,
                    aiMatchScore: r.aiMatchScore,
                    whyMatches: r.whyMatches
                }))
            });
            historyId = history._id;
        } catch (histErr) {
            console.warn("JobSearchHistory save warning:", histErr.message);
        }

        return res.status(200).json({
            message: `Search completed! Found ${results.length} matching position(s).`,
            success: true,
            results: results.slice(0, 50),
            historyId,
            tokensRemaining: user.tokens
        });

    } catch (error) {
        console.error("searchJobs fatal error:", error);
        return res.status(500).json({ message: "Internal server error: " + error.message, success: false });
    }
};

// POST /api/jobfinder/save-profile
export const saveExternalProfile = async (req, res) => {
    try {
        const userId = req.user._id;
        const { linkedin, github, portfolio } = req.body;
        const existing = await SavedExternalProfiles.findOne({ userId });
        if (existing) {
            existing.linkedin = linkedin || existing.linkedin;
            existing.github = github || existing.github;
            existing.portfolio = portfolio || existing.portfolio;
            await existing.save();
            return res.status(200).json({ message: "Profiles updated successfully", success: true, profiles: existing });
        }
        const created = await SavedExternalProfiles.create({ userId, linkedin: linkedin || "", github: github || "", portfolio: portfolio || "" });
        return res.status(201).json({ message: "Profiles saved successfully", success: true, profiles: created });
    } catch (error) {
        console.error("saveExternalProfile error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

// GET /api/jobfinder/profiles
export const getProfiles = async (req, res) => {
    try {
        const userId = req.user._id;
        const profiles = await SavedExternalProfiles.findOne({ userId });
        if (!profiles) return res.status(200).json({ success: true, profiles: { linkedin: "", github: "", portfolio: "" } });
        return res.status(200).json({ success: true, profiles });
    } catch (error) {
        console.error("getProfiles error:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

