import React from "react";
import { MapPin, Globe, FileText } from "lucide-react";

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

const CompanyDetailModal = ({ open, onClose, company }) => {
  if (!open || !company) return null;

  return (
    <>
      <style>{`
        /* ── Modal overlay ──────────────────────────────── */
        .company-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 999;
          background: rgba(10, 15, 40, 0.55);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          animation: cm-fadeIn 0.18s ease;
        }
        @keyframes cm-fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        /* ── Modal card ─────────────────────────────────── */
        .company-modal-card {
          position: relative;
          width: 100%;
          max-width: 460px;
          margin: 1rem;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 30px 80px rgba(0,0,0,0.25);
          background: #ffffff;
          animation: cm-slideUp 0.22s cubic-bezier(.34,1.36,.64,1);
        }
        @keyframes cm-slideUp {
          from { transform: translateY(40px) scale(0.97); opacity: 0; }
          to   { transform: translateY(0)    scale(1);    opacity: 1; }
        }

        /* ── Banner gradient ────────────────────────────── */
        .company-modal-banner {
          height: 90px;
          background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 60%, #1e40af 100%);
          position: relative;
        }
        .company-modal-banner::after {
          content: '';
          position: absolute;
          inset: 0;
          background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.06'%3E%3Ccircle cx='30' cy='30' r='28'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
        }

        /* ── Close button ───────────────────────────────── */
        .company-modal-close {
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
        .company-modal-close:hover { background: rgba(255,255,255,0.4); }

        /* ── Avatar ring ────────────────────────────────── */
        .company-modal-avatar-wrap {
          position: absolute;
          bottom: -36px;
          left: 28px;
          width: 72px;
          height: 72px;
          border-radius: 50%;
          border: 4px solid #ffffff;
          box-shadow: 0 4px 16px rgba(37,99,235,0.25);
          background: #dbeafe;
          overflow: hidden;
          z-index: 2;
        }
        .company-modal-avatar-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .company-modal-avatar-fallback {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          font-weight: 700;
          color: #1d4ed8;
          background: #dbeafe;
        }

        /* ── Body ───────────────────────────────────────── */
        .company-modal-body {
          padding: 52px 28px 28px 28px;
        }

        /* Name + location */
        .company-modal-name {
          font-size: 1.2rem;
          font-weight: 700;
          color: #111827;
          margin: 0;
        }
        .company-modal-location {
          font-size: 0.82rem;
          color: #6b7280;
          margin: 2px 0 4px;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        /* Description */
        .company-modal-description {
          font-size: 0.83rem;
          color: #4b5563;
          line-height: 1.6;
          margin-bottom: 18px;
          margin-top: 14px;
          border-left: 3px solid #dbeafe;
          padding-left: 10px;
        }

        /* Divider */
        .company-modal-divider {
          border: none;
          border-top: 1px solid #f1f1f1;
          margin: 14px 0;
        }

        /* Info rows */
        .company-modal-info-row {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.85rem;
          color: #374151;
          margin-bottom: 10px;
        }
        .company-modal-info-row .cm-icon {
          color: #2563eb;
          flex-shrink: 0;
        }
        .company-modal-info-row a {
          color: #2563eb;
          text-decoration: none;
        }
        .company-modal-info-row a:hover {
          text-decoration: underline;
        }

        /* Section headings */
        .company-modal-section-title {
          font-size: 0.8rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #9ca3af;
          margin: 18px 0 8px;
        }
      `}</style>

      {/* Overlay */}
      <div className="company-modal-overlay" onClick={onClose}>
        {/* Card — stop propagation so clicking inside doesn't close */}
        <div
          className="company-modal-card"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Banner */}
          <div className="company-modal-banner">
            {/* Close */}
            <button className="company-modal-close" onClick={onClose}>
              ✕
            </button>

            {/* Avatar */}
            <div className="company-modal-avatar-wrap">
              {company.logo ? (
                <img
                  src={company.logo}
                  alt={company.name}
                />
              ) : (
                <div className="company-modal-avatar-fallback">
                  {getInitials(company.name)}
                </div>
              )}
            </div>
          </div>

          {/* Body */}
          <div className="company-modal-body">
            {/* Name */}
            <h2 className="company-modal-name">
              {company.name || "N/A"}
            </h2>

            {/* Location */}
            {company.location && (
              <p className="company-modal-location">
                <MapPin size={13} />
                {company.location}
              </p>
            )}

            {/* Description */}
            {company.description && (
              <p className="company-modal-description">{company.description}</p>
            )}

            <hr className="company-modal-divider" />

            {/* Contact Info */}
            <p className="company-modal-section-title">Company Info</p>

            <div className="company-modal-info-row">
              <Globe size={15} className="cm-icon" />
              {company.website ? (
                <a
                  href={company.website.startsWith("http") ? company.website : `https://${company.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {company.website}
                </a>
              ) : (
                <span>—</span>
              )}
            </div>
            
            <div className="company-modal-info-row">
              <FileText size={15} className="cm-icon" />
              <span>Registered on: {company.createdAt ? company.createdAt.split("T")[0] : "—"}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CompanyDetailModal;
