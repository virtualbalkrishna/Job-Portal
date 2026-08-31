import React from "react";
import { downloadResume, getResumeProxyUrl } from "@/utils/downloadResume";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import {
  Mail,
  Phone,
  FileText,
  Download,
  User,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  TrendingUp,
  Award,
  BookOpen,
  CheckCheck,
  AlertTriangle,
} from "lucide-react";

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
};

const MatchBar = ({ label, value, icon }) => (
  <div style={{ marginBottom: 8 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
      <span style={{ fontSize: "0.75rem", color: "#6b7280", display: "flex", alignItems: "center", gap: 4 }}>
        {icon} {label}
      </span>
      <span style={{ fontSize: "0.75rem", fontWeight: 700, color: value >= 75 ? "#15803d" : value >= 50 ? "#a16207" : "#dc2626" }}>
        {value}%
      </span>
    </div>
    <div style={{ height: 6, background: "#f3f4f6", borderRadius: 999, overflow: "hidden" }}>
      <div style={{
        height: "100%",
        width: `${value}%`,
        borderRadius: 999,
        background: value >= 75 ? "#22c55e" : value >= 50 ? "#eab308" : "#ef4444",
        transition: "width 0.4s ease",
      }} />
    </div>
  </div>
);

const StatusBadge = ({ status }) => {
  if (status === "accepted")
    return (
      <span className="applicant-modal-status applicant-modal-status--accepted">
        <CheckCircle2 size={13} />
        Selected
      </span>
    );
  if (status === "rejected")
    return (
      <span className="applicant-modal-status applicant-modal-status--rejected">
        <XCircle size={13} />
        Rejected
      </span>
    );
  return (
    <span className="applicant-modal-status applicant-modal-status--pending">
      <Clock size={13} />
      Pending
    </span>
  );
};

/**
 * ApplicantDetailModal Component
 * 
 * What it does: Displays a detailed modal view of a specific applicant for a job.
 * Allows recruiters to view applicant details like bio, contact info, skills, and resume.
 */
const ApplicantDetailModal = ({ open, onClose, applicant, status, analysis, resumeAnalysis }) => {
  if (!applicant) return null;

  const profile = applicant?.profile || {};
  const skills = profile?.skills || [];
  const resumeOriginalName = profile?.resumeOriginalName || "Resume";

  return (
    <>
      <style>{`
        /* ── Modal overlay ──────────────────────────────── */
        .applicant-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 999;
          background: rgba(10, 15, 40, 0.55);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          animation: am-fadeIn 0.18s ease;
        }
        @keyframes am-fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        /* ── Modal card ─────────────────────────────────── */
        .applicant-modal-card {
          position: relative;
          width: 100%;
          max-width: 460px;
          margin: 1rem;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 30px 80px rgba(0,0,0,0.25);
          background: #ffffff;
          animation: am-slideUp 0.22s cubic-bezier(.34,1.36,.64,1);
        }
        @keyframes am-slideUp {
          from { transform: translateY(40px) scale(0.97); opacity: 0; }
          to   { transform: translateY(0)    scale(1);    opacity: 1; }
        }

        /* ── Banner gradient ────────────────────────────── */
        .applicant-modal-banner {
          height: 90px;
          background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 60%, #a855f7 100%);
          position: relative;
        }
        .applicant-modal-banner::after {
          content: '';
          position: absolute;
          inset: 0;
          background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.06'%3E%3Ccircle cx='30' cy='30' r='28'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
        }

        /* ── Close button ───────────────────────────────── */
        .applicant-modal-close {
          position: absolute;
          top: 10px;
          right: 12px;
          background: rgba(255,255,255,0.25);
          border: none;
          border-radius: 50%;
          width: 30px;
          height: 30px;
          cursor: pointer;
          color: #fff;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s;
          z-index: 2;
        }
        .applicant-modal-close:hover { background: rgba(255,255,255,0.4); }

        /* ── Avatar ring ────────────────────────────────── */
        .applicant-modal-avatar-wrap {
          position: absolute;
          bottom: -36px;
          left: 28px;
          width: 72px;
          height: 72px;
          border-radius: 50%;
          border: 4px solid #ffffff;
          box-shadow: 0 4px 16px rgba(79,70,229,0.25);
          background: #e0e7ff;
          overflow: hidden;
          z-index: 2;
        }
        .applicant-modal-avatar-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .applicant-modal-avatar-fallback {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          font-weight: 700;
          color: #4f46e5;
          background: #e0e7ff;
        }

        /* ── Body ───────────────────────────────────────── */
        .applicant-modal-body {
          padding: 52px 28px 28px 28px;
        }

        /* Name + role */
        .applicant-modal-name {
          font-size: 1.2rem;
          font-weight: 700;
          color: #111827;
          margin: 0;
        }
        .applicant-modal-role {
          font-size: 0.82rem;
          color: #6b7280;
          margin: 2px 0 4px;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        /* Status */
        .applicant-modal-status {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 0.75rem;
          font-weight: 600;
          margin-bottom: 14px;
        }
        .applicant-modal-status--accepted {
          background: #dcfce7; color: #15803d;
        }
        .applicant-modal-status--rejected {
          background: #fee2e2; color: #dc2626;
        }
        .applicant-modal-status--pending {
          background: #f3f4f6; color: #6b7280;
        }

        /* Bio */
        .applicant-modal-bio {
          font-size: 0.83rem;
          color: #4b5563;
          line-height: 1.6;
          margin-bottom: 18px;
          border-left: 3px solid #e0e7ff;
          padding-left: 10px;
        }

        /* Divider */
        .applicant-modal-divider {
          border: none;
          border-top: 1px solid #f1f1f1;
          margin: 14px 0;
        }

        /* Info rows */
        .applicant-modal-info-row {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.85rem;
          color: #374151;
          margin-bottom: 10px;
        }
        .applicant-modal-info-row .am-icon {
          color: #6366f1;
          flex-shrink: 0;
        }

        /* Section headings */
        .applicant-modal-section-title {
          font-size: 0.8rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #9ca3af;
          margin: 18px 0 8px;
        }

        /* Skills */
        .applicant-modal-skills {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .applicant-modal-skill {
          background: #ede9fe;
          color: #5b21b6;
          border-radius: 999px;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 3px 12px;
        }

        /* Resume link */
        .applicant-modal-resume-link {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #4f46e5;
          font-size: 0.83rem;
          font-weight: 600;
          text-decoration: none;
          background: #eef2ff;
          padding: 6px 14px;
          border-radius: 8px;
          transition: background 0.18s;
          margin-right: 8px;
        }
        .applicant-modal-resume-link:hover { background: #e0e7ff; }

        /* Applied date chip */
        .applicant-modal-date-chip {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 0.78rem;
          color: #6b7280;
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 5px 12px;
        }
      `}</style>

      {/* Overlay */}
      <div className="applicant-modal-overlay" onClick={onClose}>
        {/* Card — stop propagation so clicking inside doesn't close */}
        <div
          className="applicant-modal-card"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Banner */}
          <div className="applicant-modal-banner">
            {/* Close */}
            <button className="applicant-modal-close" onClick={onClose}>
              ✕
            </button>

            {/* Avatar */}
            <div className="applicant-modal-avatar-wrap">
              {profile?.profilePhoto ? (
                <img
                  src={profile.profilePhoto}
                  alt={applicant?.fullname}
                />
              ) : (
                <div className="applicant-modal-avatar-fallback">
                  {getInitials(applicant?.fullname)}
                </div>
              )}
            </div>
          </div>

          {/* Body */}
          <div className="applicant-modal-body">
            {/* Name */}
            <h2 className="applicant-modal-name">
              {applicant?.fullname || "N/A"}
            </h2>

            {/* Role */}
            <p className="applicant-modal-role">
              <User size={13} />
              {applicant?.role || "Applicant"}
            </p>

            {/* Status */}
            <StatusBadge status={status} />

            {/* ── AI Analysis Section (prominent, near top banner) ───── */}
            {analysis && (
              <>
                <hr className="applicant-modal-divider" />
                <p className="applicant-modal-section-title" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <Sparkles size={14} /> AI Analysis
                </p>

                {/* Overall Match Score + Recommendation side by side */}
                <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
                  {/* Circular match score */}
                  <div style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minWidth: 64,
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    background: analysis.matchScore >= 75 ? "#dcfce7" : analysis.matchScore >= 50 ? "#fef9c3" : "#fee2e2",
                    color: analysis.matchScore >= 75 ? "#15803d" : analysis.matchScore >= 50 ? "#a16207" : "#dc2626",
                    fontSize: "1.3rem",
                    fontWeight: 800,
                  }}>
                    {analysis.matchScore}%
                  </div>

                  {/* Recommendation + reason */}
                  <div style={{ flex: 1 }}>
                    {analysis.recommendation === "select" && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "#dcfce7", color: "#15803d", borderRadius: 999, padding: "3px 12px", fontSize: "0.75rem", fontWeight: 700, marginBottom: 4 }}>
                        <CheckCircle2 size={13} /> RECOMMEND SELECT
                      </span>
                    )}
                    {analysis.recommendation === "review" && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "#fef9c3", color: "#a16207", borderRadius: 999, padding: "3px 12px", fontSize: "0.75rem", fontWeight: 700, marginBottom: 4 }}>
                        <Clock size={13} /> RECOMMEND REVIEW
                      </span>
                    )}
                    {analysis.recommendation === "reject" && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "#fee2e2", color: "#dc2626", borderRadius: 999, padding: "3px 12px", fontSize: "0.75rem", fontWeight: 700, marginBottom: 4 }}>
                        <XCircle size={13} /> RECOMMEND REJECT
                      </span>
                    )}
                    {analysis.recommendationReason && (
                      <p style={{ fontSize: "0.72rem", color: "#6b7280", fontStyle: "italic", margin: 0, lineHeight: 1.3 }}>
                        {analysis.recommendationReason}
                      </p>
                    )}
                  </div>
                </div>

                {/* Match Breakdown Bars */}
                <div style={{ marginBottom: 12 }}>
                  <MatchBar label="Skills Match" value={analysis.skillMatch} icon={<TrendingUp size={13} />} />
                  <MatchBar label="Experience Match" value={analysis.experienceMatch} icon={<Award size={13} />} />
                  <MatchBar label="Education Match" value={analysis.educationMatch} icon={<BookOpen size={13} />} />
                </div>

                {/* Matched Skills */}
                {analysis.matchedSkills?.length > 0 && (
                  <>
                    <p className="applicant-modal-section-title" style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <CheckCheck size={13} style={{ color: "#15803d" }} /> Matched Skills ({analysis.matchedSkills.length})
                    </p>
                    <div className="applicant-modal-skills" style={{ marginBottom: 10 }}>
                      {analysis.matchedSkills.map((skill, i) => (
                        <span key={i} style={{ background: "#dcfce7", color: "#15803d", borderRadius: 999, fontSize: "0.7rem", fontWeight: 600, padding: "2px 10px" }}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </>
                )}

                {/* Missing Skills */}
                {analysis.missingSkills?.length > 0 && (
                  <>
                    <p className="applicant-modal-section-title" style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <AlertTriangle size={13} style={{ color: "#dc2626" }} /> Missing Skills ({analysis.missingSkills.length})
                    </p>
                    <div className="applicant-modal-skills" style={{ marginBottom: 10 }}>
                      {analysis.missingSkills.map((skill, i) => (
                        <span key={i} style={{ background: "#fee2e2", color: "#dc2626", borderRadius: 999, fontSize: "0.7rem", fontWeight: 600, padding: "2px 10px" }}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </>
                )}

                <hr className="applicant-modal-divider" />
              </>
            )}

            {/* ── Resume ATS Analysis Section ──────────────────── */}
            {resumeAnalysis && (
              <>
                <hr className="applicant-modal-divider" />
                <p className="applicant-modal-section-title" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <FileText size={14} /> Resume ATS Analysis
                </p>

                {/* ATS Score + Breakdown */}
                <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
                  <div style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minWidth: 56,
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    background: resumeAnalysis.atsScore >= 80 ? "#dcfce7" : resumeAnalysis.atsScore >= 60 ? "#fef9c3" : "#fee2e2",
                    color: resumeAnalysis.atsScore >= 80 ? "#15803d" : resumeAnalysis.atsScore >= 60 ? "#a16207" : "#dc2626",
                    fontSize: "1.1rem",
                    fontWeight: 800,
                  }}>
                    {resumeAnalysis.atsScore}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#374151", marginBottom: 4 }}>ATS Score Breakdown</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2px 12px" }}>
                      {[
                        { label: "Formatting", value: resumeAnalysis.atsBreakdown?.formatting },
                        { label: "Keywords", value: resumeAnalysis.atsBreakdown?.keywordOptimization },
                        { label: "Skills", value: resumeAnalysis.atsBreakdown?.skills },
                        { label: "Experience", value: resumeAnalysis.atsBreakdown?.experience },
                        { label: "Education", value: resumeAnalysis.atsBreakdown?.education },
                        { label: "Projects", value: resumeAnalysis.atsBreakdown?.projects },
                      ].map((item) => (
                        <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.65rem" }}>
                          <span style={{ color: "#9ca3af", minWidth: 60 }}>{item.label}</span>
                          <div style={{ flex: 1, height: 4, background: "#f3f4f6", borderRadius: 4, overflow: "hidden" }}>
                            <div style={{ width: `${item.value || 0}%`, height: "100%", borderRadius: 4, background: "#6366f1" }} />
                          </div>
                          <span style={{ fontWeight: 600, color: "#374151", minWidth: 20, textAlign: "right" }}>{item.value || 0}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Strengths & Weaknesses */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
                  {resumeAnalysis.strengths?.length > 0 && (
                    <div style={{ background: "#f0fdf4", borderRadius: 8, padding: 8, border: "1px solid #bbf7d0" }}>
                      <p style={{ fontSize: "0.65rem", fontWeight: 700, textTransform: "uppercase", color: "#15803d", marginBottom: 4 }}>Strengths</p>
                      <ul style={{ margin: 0, paddingLeft: 14, fontSize: "0.68rem", color: "#166534" }}>
                        {resumeAnalysis.strengths.slice(0, 3).map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {resumeAnalysis.weaknesses?.length > 0 && (
                    <div style={{ background: "#fef2f2", borderRadius: 8, padding: 8, border: "1px solid #fecaca" }}>
                      <p style={{ fontSize: "0.65rem", fontWeight: 700, textTransform: "uppercase", color: "#dc2626", marginBottom: 4 }}>Weaknesses</p>
                      <ul style={{ margin: 0, paddingLeft: 14, fontSize: "0.68rem", color: "#991b1b" }}>
                        {resumeAnalysis.weaknesses.slice(0, 3).map((w, i) => (
                          <li key={i}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Skills by category */}
                {(() => {
                  const skillCategories = [
                    { label: "Languages", data: resumeAnalysis.skills?.programmingLanguages, color: "#4f46e5", bg: "#eef2ff" },
                    { label: "Frameworks", data: resumeAnalysis.skills?.frameworks, color: "#7c3aed", bg: "#f5f3ff" },
                    { label: "Databases", data: resumeAnalysis.skills?.databases, color: "#059669", bg: "#ecfdf5" },
                    { label: "Tools", data: resumeAnalysis.skills?.tools, color: "#d97706", bg: "#fffbeb" },
                    { label: "Cloud", data: resumeAnalysis.skills?.cloud, color: "#e11d48", bg: "#fff1f2" },
                  ].filter(c => c.data?.length > 0);
                  if (skillCategories.length === 0) return null;
                  return (
                    <>
                      <p className="applicant-modal-section-title" style={{ marginTop: 0 }}>Skills</p>
                      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
                        {skillCategories.map((cat) => (
                          <div key={cat.label}>
                            <p style={{ fontSize: "0.6rem", fontWeight: 700, textTransform: "uppercase", color: "#9ca3af", marginBottom: 3 }}>{cat.label}</p>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                              {cat.data.map((skill, i) => (
                                <span key={i} style={{ background: cat.bg, color: cat.color, borderRadius: 4, fontSize: "0.65rem", fontWeight: 600, padding: "1px 8px" }}>
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()}

                {/* Missing Skills */}
                {resumeAnalysis.missingSkills?.length > 0 && (
                  <>
                    <p className="applicant-modal-section-title" style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <AlertTriangle size={13} style={{ color: "#dc2626" }} /> Missing Skills
                    </p>
                    <div className="applicant-modal-skills" style={{ marginBottom: 8 }}>
                      {resumeAnalysis.missingSkills.slice(0, 8).map((skill, i) => (
                        <span key={i} style={{ background: "#fee2e2", color: "#dc2626", borderRadius: 999, fontSize: "0.65rem", fontWeight: 600, padding: "1px 8px" }}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </>
                )}

                {/* Recommendations */}
                {resumeAnalysis.recommendations?.length > 0 && (
                  <div style={{ background: "#fffbeb", borderRadius: 8, padding: 8, border: "1px solid #fde68a", marginBottom: 4 }}>
                    <p style={{ fontSize: "0.65rem", fontWeight: 700, textTransform: "uppercase", color: "#b45309", marginBottom: 4 }}>Improvement Suggestions</p>
                    <ol style={{ margin: 0, paddingLeft: 16, fontSize: "0.68rem", color: "#92400e" }}>
                      {resumeAnalysis.recommendations.slice(0, 4).map((rec, i) => (
                        <li key={i} style={{ marginBottom: 2 }}>{rec}</li>
                      ))}
                    </ol>
                  </div>
                )}

                {resumeAnalysis.careerLevel && (
                  <p style={{ fontSize: "0.65rem", color: "#9ca3af", marginTop: 4 }}>
                    Career Level: <strong>{resumeAnalysis.careerLevel}</strong> · Experience: <strong>{resumeAnalysis.experience?.years || "N/A"} yrs</strong>
                  </p>
                )}

                <hr className="applicant-modal-divider" />
              </>
            )}

            {/* Bio */}
            {profile?.bio && (
              <p className="applicant-modal-bio">{profile.bio}</p>
            )}

            <hr className="applicant-modal-divider" />

            {/* Contact */}
            <p className="applicant-modal-section-title">Contact Info</p>

            <div className="applicant-modal-info-row">
              <Mail size={15} className="am-icon" />
              <span>{applicant?.email || "—"}</span>
            </div>

            <div className="applicant-modal-info-row">
              <Phone size={15} className="am-icon" />
              <span>{applicant?.phoneNumber || "—"}</span>
            </div>

            {/* Skills */}
            {skills.length > 0 && (
              <>
                <p className="applicant-modal-section-title">Skills</p>
                <div className="applicant-modal-skills">
                  {skills.map((skill, i) => (
                    <span key={i} className="applicant-modal-skill">
                      {skill}
                    </span>
                  ))}
                </div>
              </>
            )}

            {/* Resume */}
            {profile?.resume && (
              <>
                <p className="applicant-modal-section-title">Resume</p>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {/* View — opens PDF in a new tab */}
                  <a
                    href={getResumeProxyUrl(profile.resume, resumeOriginalName || `${applicant?.fullname}_Resume.pdf`, "inline")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="applicant-modal-resume-link"
                  >
                    <FileText size={14} />
                    {resumeOriginalName}
                  </a>
                  {/* Download — fetch+blob bypasses cross-origin restriction */}
                  <button
                    onClick={() =>
                      downloadResume(
                        profile.resume,
                        resumeOriginalName || `${applicant?.fullname}_Resume.pdf`
                      )
                    }
                    className="applicant-modal-resume-link"
                    style={{ cursor: "pointer", border: "none" }}
                  >
                    <Download size={14} />
                    Download
                  </button>
                </div>
              </>
            )}

            <hr className="applicant-modal-divider" />

            {/* Applied date */}
            {applicant?.appliedDate && (
              <span className="applicant-modal-date-chip">
                <CalendarDays size={13} />
                Applied: {applicant.appliedDate}
              </span>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ApplicantDetailModal;
