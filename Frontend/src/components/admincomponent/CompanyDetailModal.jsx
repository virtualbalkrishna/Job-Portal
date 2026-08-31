/* ============================================================
   CompanyDetailModal Component
   ============================================================
   Purpose:
     A polished modal dialog that displays detailed company
     information including name, logo, location (with Google Maps
     link), description, website, and registration date.
   
   Props:
     - open    : boolean - controls visibility
     - onClose : function - called when overlay or close button is clicked
     - company : object with shape:
         { name, logo, location, mapUrl, description,
           website, createdAt }
   
   Key features:
     - Animated overlay (fadeIn) + card (slideUp)
     - Blue gradient banner with decorative dot pattern
     - Avatar with logo image or fallback initials
     - Location rendered as a clickable Google Maps link
       (uses getCompanyMapUrl utility)
     - Clean info rows for website and registration date
   
   Styling:
     - Uses embedded <style> tag with scoped CSS classes
     - Clicking the overlay closes the modal
     - Clicking inside the card is stopped via e.stopPropagation()
   ============================================================ */

import React from "react";
import { MapPin, Globe, FileText } from "lucide-react";
import { getCompanyMapUrl } from "@/utils/companyUtils";

/* getInitials: extracts up to 2 uppercase initials from a name */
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
      {/* Scoped CSS styles for the modal */}
      <style>{`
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

        /* Blue gradient banner at the top */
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

        /* Avatar circle overlapping the banner and body */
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

        .company-modal-body {
          padding: 52px 28px 28px 28px;
        }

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

        .company-modal-description {
          font-size: 0.83rem;
          color: #4b5563;
          line-height: 1.6;
          margin-bottom: 18px;
          margin-top: 14px;
          border-left: 3px solid #dbeafe;
          padding-left: 10px;
        }

        .company-modal-divider {
          border: none;
          border-top: 1px solid #f1f1f1;
          margin: 14px 0;
        }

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

        .company-modal-section-title {
          font-size: 0.8rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #9ca3af;
          margin: 18px 0 8px;
        }
      `}</style>

      {/* Overlay backdrop (click to close) */}
      <div className="company-modal-overlay" onClick={onClose}>
        {/* Card — stop propagation so clicking inside doesn't close */}
        <div
          className="company-modal-card"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Banner with close button and avatar */}
          <div className="company-modal-banner">
            <button className="company-modal-close" onClick={onClose}>
              ✕
            </button>

            {/* Avatar: show logo or fallback initials */}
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

          {/* Body content */}
          <div className="company-modal-body">
            <h2 className="company-modal-name">
              {company.name || "N/A"}
            </h2>

            {/* Location with optional Google Maps link */}
            {company.location && (
              (() => {
                const mapUrl = getCompanyMapUrl(company);
                if (mapUrl) {
                  return (
                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="company-modal-location hover:underline hover:text-blue-600 transition-colors"
                      style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
                    >
                      <MapPin size={13} />
                      {company.location}
                    </a>
                  );
                }
                return (
                  <p className="company-modal-location">
                    <MapPin size={13} />
                    {company.location}
                  </p>
                );
              })()
            )}

            {/* Company description */}
            {company.description && (
              <p className="company-modal-description">{company.description}</p>
            )}

            <hr className="company-modal-divider" />

            {/* Company Info section */}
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
