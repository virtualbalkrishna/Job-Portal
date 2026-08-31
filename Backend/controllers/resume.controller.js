import https from "https";
import ResumeAnalysis from "../models/resumeAnalysis.model.js";
import cloudinary from "../utils/cloud.js";
import getDataUri from "../utils/datauri.js";
import {
  extractTextFromBuffer,
  analyzeResumeWithAI,
  matchResumeToJobs,
} from "../services/resumeAnalysis.service.js";
import { User } from "../models/user.model.js";
import { TokenTransaction } from "../models/tokenTransaction.model.js";

export const uploadResume = async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res
        .status(400)
        .json({ message: "No file uploaded", success: false });
    }

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowedTypes.includes(file.mimetype)) {
      return res.status(400).json({
        message: "Invalid file type. Only PDF and DOCX are supported.",
        success: false,
      });
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return res.status(400).json({
        message: "File too large. Maximum size is 5MB.",
        success: false,
      });
    }

    const fileUri = getDataUri(file);
    const cloudResponse = await cloudinary.uploader.upload(fileUri.content, {
      resource_type: "raw",
      folder: "resume_analysis",
      access_mode: "public",
    });

    const analysis = await ResumeAnalysis.create({
      userId: req.user._id,
      resumeUrl: cloudResponse.secure_url,
      resumeOriginalName: file.originalname,
      status: "pending",
    });

    res.status(200).json({
      message: "Resume uploaded successfully",
      success: true,
      analysisId: analysis._id,
      resumeUrl: cloudResponse.secure_url,
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({
      message: error.message || "Failed to upload resume",
      success: false,
    });
  }
};

export const analyzeResume = async (req, res) => {
  try {
    const { analysisId } = req.body;
    if (!analysisId) {
      return res.status(400).json({
        message: "Analysis ID is required",
        success: false,
      });
    }

    const analysis = await ResumeAnalysis.findOne({
      _id: analysisId,
      userId: req.user._id,
    });
    if (!analysis) {
      return res.status(404).json({
        message: "Analysis record not found",
        success: false,
      });
    }

    // --- Token check & deduction ---
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found", success: false });
    }

    if (user.role === "student") {
      if (user.freeUsageCount < 3) {
        user.freeUsageCount += 1;
        await user.save();
      } else {
        const cost = 10;
        if (user.tokens < cost) {
          return res.status(400).json({
            message: `Insufficient tokens. You need ${cost} tokens for AI resume analysis, but you only have ${user.tokens}.`,
            success: false,
            requiresTokens: true
          });
        }
        user.tokens -= cost;
        await user.save();

        // Log token consumption
        await TokenTransaction.create({
          userId: req.user._id,
          planName: "AI Resume Analysis",
          tokens: cost,
          paymentMethod: "Deduction",
          status: "approved",
          type: "consume",
          description: "Performed AI Resume Analysis"
        });
      }
    }

    analysis.status = "processing";
    await analysis.save();

    const getPublicId = (url) => {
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
          res.on("end", () => resolve({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            body: Buffer.concat(chunks),
            headers: res.headers,
          }));
        }).on("error", reject);
      });
    };

    let buffer;
    const ext = (analysis.resumeOriginalName || "Resume.pdf").split(".").pop().toLowerCase();
    let mimeType = "";
    let fileData = null;
    const publicId = getPublicId(analysis.resumeUrl);

    // Try 1: Cloudinary API download URL (authenticated)
    if (publicId) {
      try {
        const apiUrl = cloudinary.utils.private_download_url(publicId, ext, {
          resource_type: "raw",
          type: "upload",
          expires_at: Math.floor(Date.now() / 1000) + 3600,
        });
        const res = await httpsGet(apiUrl);
        if (res.ok) fileData = res;
      } catch {}
    }

    // Try 2: CDN URL
    if (!fileData) {
      try {
        const res = await httpsGet(analysis.resumeUrl);
        if (res.ok) fileData = res;
      } catch {}
    }

    if (!fileData) {
      throw new Error("Failed to fetch resume from storage");
    }

    buffer = fileData.body;
    mimeType = fileData.headers["content-type"] || "";
    if (ext === "pdf") mimeType = "application/pdf";
    else if (ext === "docx") mimeType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    else if (ext === "doc") mimeType = "application/msword";

    const text = await extractTextFromBuffer(buffer, mimeType);

    analysis.extractedText = text.substring(0, 15000);
    await analysis.save();

    const aiResult = await analyzeResumeWithAI(analysis.extractedText);

    analysis.fullName = aiResult.fullName || "";
    analysis.summary = aiResult.summary || "";
    analysis.atsScore = aiResult.atsScore || 0;
    analysis.atsBreakdown = {
      formatting: aiResult.atsBreakdown?.formatting || 0,
      keywordOptimization: aiResult.atsBreakdown?.keywordOptimization || 0,
      skills: aiResult.atsBreakdown?.skills || 0,
      experience: aiResult.atsBreakdown?.experience || 0,
      education: aiResult.atsBreakdown?.education || 0,
      projects: aiResult.atsBreakdown?.projects || 0,
    };
    analysis.careerLevel = aiResult.careerLevel || "";
    analysis.strengths = aiResult.strengths || [];
    analysis.weaknesses = aiResult.weaknesses || [];
    analysis.skills = {
      programmingLanguages: aiResult.skills?.programmingLanguages || [],
      frameworks: aiResult.skills?.frameworks || [],
      libraries: aiResult.skills?.libraries || [],
      databases: aiResult.skills?.databases || [],
      tools: aiResult.skills?.tools || [],
      cloud: aiResult.skills?.cloud || [],
      softSkills: aiResult.skills?.softSkills || [],
    };
    analysis.missingSkills = aiResult.missingSkills || [];
    analysis.experience = {
      years: aiResult.experience?.years || "",
      rating: aiResult.experience?.rating || "",
    };
    analysis.education = aiResult.education || [];
    analysis.certifications = aiResult.certifications || [];
    analysis.projects = aiResult.projects || [];
    analysis.recommendations = aiResult.recommendations || [];

    const matchedJobs = await matchResumeToJobs(
      analysis.extractedText,
      analysis.skills,
      analysis.education,
      analysis.experience.years
    );

    analysis.recommendedJobs = matchedJobs;
    analysis.status = "completed";
    await analysis.save();

    const userObj = await User.findById(req.user._id);
    res.status(200).json({
      message: "Resume analysis completed",
      success: true,
      data: analysis,
      user: {
        _id: userObj._id,
        fullname: userObj.fullname,
        email: userObj.email,
        phoneNumber: userObj.phoneNumber,
        role: userObj.role,
        status: userObj.status,
        profile: userObj.profile,
        savedJobs: userObj.savedJobs || [],
        tokens: userObj.tokens ?? 0,
        freeUsageCount: userObj.freeUsageCount ?? 0
      }
    });
  } catch (error) {
    console.error("Analysis error:", error);

    await ResumeAnalysis.findOneAndUpdate(
      { _id: req.body.analysisId, userId: req.user._id },
      { status: "failed" }
    );

    res.status(500).json({
      message: error.message || "Failed to analyze resume",
      success: false,
    });
  }
};

export const getAnalysisResult = async (req, res) => {
  try {
    const { id } = req.params;

    const analysis = await ResumeAnalysis.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!analysis) {
      return res.status(404).json({
        message: "Analysis result not found",
        success: false,
      });
    }

    res.status(200).json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    console.error("Get result error:", error);
    res.status(500).json({
      message: error.message || "Failed to fetch analysis result",
      success: false,
    });
  }
};

export const getUserAnalyses = async (req, res) => {
  try {
    const analyses = await ResumeAnalysis.find({ userId: req.user._id })
      .select("resumeUrl resumeOriginalName atsScore status createdAt")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: analyses,
    });
  } catch (error) {
    console.error("Get analyses error:", error);
    res.status(500).json({
      message: error.message || "Failed to fetch analyses",
      success: false,
    });
  }
};

export const deleteAnalysis = async (req, res) => {
  try {
    const { id } = req.params;

    const analysis = await ResumeAnalysis.findOneAndDelete({
      _id: id,
      userId: req.user._id,
    });

    if (!analysis) {
      return res.status(404).json({
        message: "Analysis record not found",
        success: false,
      });
    }

    res.status(200).json({
      success: true,
      message: "Analysis deleted successfully",
    });
  } catch (error) {
    console.error("Delete analysis error:", error);
    res.status(500).json({
      message: error.message || "Failed to delete analysis",
      success: false,
    });
  }
};

export const getRecommendedJobs = async (req, res) => {
  try {
    const { analysisId } = req.query;

    const analysis = await ResumeAnalysis.findOne({
      _id: analysisId,
      userId: req.user._id,
    });

    if (!analysis) {
      return res.status(404).json({
        message: "Analysis not found",
        success: false,
      });
    }

    res.status(200).json({
      success: true,
      data: analysis.recommendedJobs || [],
    });
  } catch (error) {
    console.error("Recommended jobs error:", error);
    res.status(500).json({
      message: error.message || "Failed to fetch recommended jobs",
      success: false,
    });
  }
};
