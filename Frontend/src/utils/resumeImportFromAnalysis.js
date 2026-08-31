/* ============================================================
   resumeImportFromAnalysis.js
   ============================================================
   Purpose:
     Maps a ResumeAnalysis result object into the Resume Builder
     format and saves it to localStorage so the user can edit it.
   
   Usage:
     import { importAnalysisToBuilder } from "@/utils/resumeImportFromAnalysis";
     const resumeId = importAnalysisToBuilder(analysisData, templateId);
     // then navigate to: /resume-builder/edit/{templateId}?resumeId={resumeId}
   ============================================================ */

import { createEmptyResume } from "./resumeDefaults";
import { saveResume } from "./resumeStorage";
import { resumeTemplates } from "./resumeTemplates";

/**
 * importAnalysisToBuilder: converts an analysis result into a
 * resume builder object, saves it, and returns the new resume ID.
 *
 * Mapping logic:
 *   fullName       → analysis.fullName
 *   summary        → analysis.summary
 *   skills         → flatten all skill categories into one array
 *   education      → convert string[] to { degree, school } objects
 *   certifications → analysis.certifications (already string[])
 *   experience     → empty (analysis doesn't have structured exp entries)
 *
 * @param {Object} analysis - The analysis result from Redux (currentAnalysis)
 * @param {string} templateId - Which template to use (defaults to first)
 * @returns {string|null} The saved resume's ID, or null on failure
 */
export const importAnalysisToBuilder = (analysis, templateId) => {
  if (!analysis) return null;

  const base = createEmptyResume();
  base.templateId = templateId || resumeTemplates[0]?.id || "classic";
  base.id = crypto.randomUUID();

  /* ── fullName ─────────────────────────────────── */
  base.fullName = analysis.fullName || "";

  /* ── title (from careerLevel or empty) ──────────── */
  base.title = analysis.careerLevel
    ? `${analysis.careerLevel} Professional`
    : "";

  /* ── summary ──────────────────────────────────── */
  base.summary = analysis.summary || "";

  /* ── skills: flatten all categories into one array ─ */
  const skillCategories = [
    "programmingLanguages",
    "frameworks",
    "libraries",
    "databases",
    "tools",
    "cloud",
    "softSkills",
  ];
  const allSkills = [];
  if (analysis.skills && typeof analysis.skills === "object") {
    skillCategories.forEach((cat) => {
      if (Array.isArray(analysis.skills[cat])) {
        analysis.skills[cat].forEach((s) => {
          if (s && !allSkills.includes(s)) allSkills.push(s);
        });
      }
    });
  }
  base.skills = allSkills.length > 0 ? allSkills : [""];

  /* ── education: string[] → { degree, school } objects ─ */
  if (Array.isArray(analysis.education) && analysis.education.length > 0) {
    base.education = analysis.education.map((entry) => {
      if (typeof entry === "string") {
        /* Try to split "Degree - School" or "Degree, School" */
        const parts = entry.split(/[–\-,;]\s*/);
        return {
          id: crypto.randomUUID(),
          degree: parts[0]?.trim() || entry,
          school: parts[1]?.trim() || "",
          location: parts[2]?.trim() || "",
          graduationYear: "",
        };
      }
      return {
        id: crypto.randomUUID(),
        degree: "",
        school: "",
        location: "",
        graduationYear: "",
      };
    });
  }

  /* ── certifications ───────────────────────────── */
  if (Array.isArray(analysis.certifications) && analysis.certifications.length > 0) {
    base.certifications = analysis.certifications.filter(Boolean);
  }

  /* ── Save and return ID ───────────────────────── */
  const saved = saveResume(base);
  return saved.id;
};
