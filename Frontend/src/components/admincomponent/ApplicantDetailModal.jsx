import React from "react";
import { downloadResume } from "@/utils/downloadResume";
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

const ApplicantDetailModal = ({ open, onClose, applicant, status }) => {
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
                    href={profile.resume}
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
