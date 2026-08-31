import React, { useMemo, useState } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { MoreHorizontal, Sparkles, Loader2, ExternalLink } from "lucide-react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import axios from "axios";
import { APPLICATION_API_ENDPOINT } from "@/utils/data";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import ApplicantDetailModal from "./ApplicantDetailModal";
import { downloadResume, getResumeProxyUrl } from "@/utils/downloadResume";

/**
 * Helper: Generates 1-2 uppercase initials from a full name string.
 * Used as a fallback when the applicant has no profile photo.
 */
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

/**
 * Constant list of status options available in the action popover for each applicant.
 * 'pending' is the default, 'accepted' means selected, 'rejected' means declined.
 */
const shortlistingStatus = [
  { label: "Pending", value: "pending" },
  { label: "Selected", value: "accepted" },
  { label: "Rejected", value: "rejected" },
];

/**
 * Helper: Returns the CSS class for a colored status badge based on the status string.
 */
const getStatusBadgeClass = (status) => {
  if (status === "accepted") return "bg-green-100 text-green-700";
  if (status === "rejected") return "bg-red-100 text-red-700";
  return "bg-gray-100 text-gray-700";
};

/**
 * ApplicantsTable Component
 *
 * What it does: Renders a detailed table of all applicants for a specific job.
 * Features: View/download resume, update application status (Pending/Selected/Rejected),
 * and open a detailed profile modal for each applicant.
 *
 * Why it exists: The main UI for a recruiter to review candidates and make hiring decisions.
 */
const ApplicantsTable = () => {
  const navigate = useNavigate();

  // Pull the applicants data (job with populated applications) from Redux
  const { applicants } = useSelector((store) => store.application);

  /**
   * Local state: tracks status changes made in THIS session (before page reload).
   * Key = application._id, Value = new status string.
   * This allows the UI to update instantly without re-fetching the entire list.
   */
  const [statusByApplicationId, setStatusByApplicationId] = useState({});

  // Modal state: holds the applicant object and their status to pass to the modal
  const [modalData, setModalData] = useState(null); // { applicant, status, appliedDate }

  // Local state to cache AI analysis results keyed by application._id
  const [analysisById, setAnalysisById] = useState({});
  // Track which applications are currently being analyzed
  const [analyzingIds, setAnalyzingIds] = useState({});

  /**
   * useMemo to derive the applications array from the Redux 'applicants' object.
   * Only recomputes when applicants.applications changes, for performance.
   */
  const applications = useMemo(
    () => applicants?.applications || [],
    [applicants?.applications]
  );

  /**
   * statusHandler
   *
   * What it does: Sends an API request to update an applicant's status,
   * then updates local state to immediately reflect the change in the UI.
   *
   * @param {string} status - The new status ('pending', 'accepted', 'rejected').
   * @param {string} id - The MongoDB _id of the Application document to update.
   */
  const statusHandler = async (status, id) => {
    try {
      axios.defaults.withCredentials = true;
      const res = await axios.post(
        `${APPLICATION_API_ENDPOINT}/status/${id}/update`,
        { status }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        // Optimistically update the local status map so the badge changes immediately
        setStatusByApplicationId((prev) => ({ ...prev, [id]: status }));
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update status");
    }
  };

  /**
   * analyzeHandler
   *
   * Calls the backend AI analysis endpoint for a single applicant.
   * On success, stores the analysis result in local state so the UI updates immediately.
   */
  const analyzeHandler = async (applicationId) => {
    setAnalyzingIds((prev) => ({ ...prev, [applicationId]: true }));
    try {
      axios.defaults.withCredentials = true;
      const res = await axios.get(
        `${APPLICATION_API_ENDPOINT}/analyze/${applicationId}`
      );
      if (res.data.success) {
        const data = {
          analysis: res.data.analysis,
          resumeAnalysis: res.data.resumeAnalysis || null,
        };
        setAnalysisById((prev) => ({
          ...prev,
          [applicationId]: data,
        }));
        toast.success("AI analysis completed");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Analysis failed");
    } finally {
      setAnalyzingIds((prev) => ({ ...prev, [applicationId]: false }));
    }
  };

  /**
   * getMatchColor
   *
   * Returns a CSS class string for the match percentage badge color.
   */
  const getMatchColor = (score) => {
    if (score >= 75) return "bg-green-100 text-green-700";
    if (score >= 50) return "bg-yellow-100 text-yellow-700";
    return "bg-red-100 text-red-700";
  };

  /**
   * getRecommendationBadge
   *
   * Returns a JSX badge for the AI recommendation.
   */
  const getRecommendationBadge = (rec) => {
    if (rec === "select")
      return <span className="rounded-full px-2 py-0.5 text-xs font-semibold bg-green-100 text-green-700">Select</span>;
    if (rec === "reject")
      return <span className="rounded-full px-2 py-0.5 text-xs font-semibold bg-red-100 text-red-700">Reject</span>;
    return <span className="rounded-full px-2 py-0.5 text-xs font-semibold bg-yellow-100 text-yellow-700">Review</span>;
  };

  /**
   * openModal
   *
   * Prepares the modal data for a specific applicant and opens the ApplicantDetailModal.
   * Spreads the applicant object and adds the formatted applied date.
   */
  const openModal = async (item, status) => {
    let analysis = analysisById[item._id]?.analysis || item?.aiAnalysis || null;
    let resumeAnalysis = analysisById[item._id]?.resumeAnalysis || null;
    if (!analysisById[item._id] && !analyzingIds[item._id]) {
      setAnalyzingIds((prev) => ({ ...prev, [item._id]: true }));
      try {
        axios.defaults.withCredentials = true;
        const res = await axios.get(
          `${APPLICATION_API_ENDPOINT}/analyze/${item._id}`
        );
        if (res.data.success) {
          analysis = res.data.analysis;
          resumeAnalysis = res.data.resumeAnalysis || null;
          setAnalysisById((prev) => ({
            ...prev,
            [item._id]: { analysis: res.data.analysis, resumeAnalysis },
          }));
        }
      } catch (error) {
        toast.error(error?.response?.data?.message || "Analysis failed");
      } finally {
        setAnalyzingIds((prev) => ({ ...prev, [item._id]: false }));
      }
    }
    setModalData({
      applicant: {
        ...item.applicant,
        appliedDate: item?.createdAt?.split("T")[0] || "N/A",
      },
      status,
      analysis,
      resumeAnalysis,
    });
  };

  return (
    <div>
      {/* Render the applicant detail modal when a row is clicked */}
      {modalData && (
        <ApplicantDetailModal
          open={!!modalData}
          onClose={() => setModalData(null)}
          applicant={modalData.applicant}
          status={modalData.status}
          analysis={modalData.analysis}
          resumeAnalysis={modalData.resumeAnalysis}
        />
      )}

      <Table>
        <TableCaption>A list of your recent applied user</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-14">S.N.</TableHead>
            <TableHead>FullName</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Resume</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Match %</TableHead>
            <TableHead>AI Rec.</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {applications.length > 0 ? (
            applications.map((item, index) => {
              /**
               * Resolve the current status for this application.
               * Priority: local state override (from statusHandler) > server data > 'pending'
               */
              const status =
                statusByApplicationId[item._id] || item?.status || "pending";

              // Resolve the AI analysis for this application (local cache > server data)
              const rowAnalysis = analysisById[item._id]?.analysis || item?.aiAnalysis || null;

              // Map the status value to a human-readable label for display
              const statusLabel =
                status === "accepted"
                  ? "Selected"
                  : status === "rejected"
                  ? "Rejected"
                  : "Pending";

              return (
                <TableRow key={item._id}>
                  <TableCell className="text-gray-600 font-medium">
                    {index + 1}
                  </TableCell>

                  {/* ── Applicant Name + Clickable Avatar ────────────── */}
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {/* Clicking the avatar or name opens the detailed profile modal */}
                      <Avatar
                        className="h-9 w-9 cursor-pointer ring-2 ring-transparent hover:ring-indigo-400 transition-all duration-200"
                        onClick={() => openModal(item, status)}
                        title="Click to view full profile"
                      >
                        <AvatarImage
                          src={item?.applicant?.profile?.profilePhoto}
                          alt={item?.applicant?.fullname || "Applicant"}
                        />
                        <AvatarFallback className="bg-blue-100 text-blue-700 text-xs font-semibold">
                          {getInitials(item?.applicant?.fullname)}
                        </AvatarFallback>
                      </Avatar>
                      <span
                        className="font-medium text-gray-900 cursor-pointer hover:text-indigo-600 transition-colors duration-150"
                        onClick={() => openModal(item, status)}
                        title="Click to view full profile"
                      >
                        {item?.applicant?.fullname || "N/A"}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>{item?.applicant?.email}</TableCell>
                  <TableCell>{item?.applicant?.phoneNumber}</TableCell>

                  {/* ── Resume: View (new tab) & Download (blob) ──────── */}
                  <TableCell>
                    {item.applicant?.profile?.resume ? (
                      <div className="flex items-center gap-2">
                        {/* "View" opens the PDF in a new browser tab */}
                        <a
                          className="text-blue-600 cursor-pointer hover:underline"
                          href={getResumeProxyUrl(item?.applicant?.profile?.resume, item?.applicant?.profile?.resumeOriginalName || `${item?.applicant?.fullname}_Resume.pdf`, "inline")}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View
                        </a>
                        {/* "Download" uses a fetch+blob approach to bypass cross-origin restrictions */}
                        <button
                          className="text-blue-600 cursor-pointer hover:underline bg-transparent border-0 p-0 font-inherit"
                          onClick={() =>
                            downloadResume(
                              item?.applicant?.profile?.resume,
                              item?.applicant?.profile?.resumeOriginalName || `${item?.applicant?.fullname}_Resume.pdf`
                            )
                          }
                        >
                          Download
                        </button>
                      </div>
                    ) : (
                      <span>NA</span>
                    )}
                  </TableCell>

                  {/* Trim the ISO datetime to show only the date portion */}
                  <TableCell>{item?.createdAt?.split("T")[0] || "N/A"}</TableCell>

                  {/* ── AI Match Percentage ─────────────────────────── */}
                  <TableCell>
                    {rowAnalysis ? (
                      <span className={`rounded-full px-2 py-1 text-xs font-medium ${getMatchColor(rowAnalysis.matchScore)}`}>
                        {rowAnalysis.matchScore}%
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </TableCell>

                  {/* ── AI Recommendation ───────────────────────────── */}
                  <TableCell>
                    {rowAnalysis ? (
                      getRecommendationBadge(rowAnalysis.recommendation)
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </TableCell>

                  {/* ── Status Badge ──────────────────────────────────── */}
                  <TableCell>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${getStatusBadgeClass(
                        status
                      )}`}
                    >
                      {statusLabel}
                    </span>
                  </TableCell>

                  {/* ── Action Popover (Status Radio Buttons) ─────────── */}
                  <TableCell className="text-right cursor-pointer">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button type="button" variant="ghost" size="icon-sm">
                          <MoreHorizontal />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-44">
                        {/* Full Analysis Page link */}
                        <div
                          onClick={() => navigate(`/admin/analysis/${item._id}`)}
                          className="flex w-fit items-center my-2 cursor-pointer text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                        >
                          <ExternalLink size={14} className="mr-1" />
                          Full Analysis
                        </div>
                        <hr className="my-1 border-gray-200" />
                        {/* AI Analyze button */}
                        <div
                          onClick={() => analyzeHandler(item._id)}
                          className="flex w-fit items-center my-2 cursor-pointer text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                        >
                          {analyzingIds[item._id] ? (
                            <Loader2 size={14} className="mr-1 animate-spin" />
                          ) : (
                            <Sparkles size={14} className="mr-1" />
                          )}
                          {analyzingIds[item._id] ? "Analyzing..." : "AI Analyze"}
                        </div>
                        <hr className="my-1 border-gray-200" />
                        {/* Render a radio button for each possible status option */}
                        {shortlistingStatus.map((statusOption, idx) => (
                          <div
                            onClick={() =>
                              statusHandler(statusOption.value, item?._id)
                            }
                            key={idx}
                            className="flex w-fit items-center my-2 cursor-pointer"
                          >
                            <input
                              type="radio"
                              name={`shortlistingStatus-${item?._id}`}
                              value={statusOption.value}
                              checked={statusOption.value === status}
                              readOnly
                            />{" "}
                            {statusOption.label}
                          </div>
                        ))}
                      </PopoverContent>
                    </Popover>
                  </TableCell>
                </TableRow>
              );
            })
          ) : (
            // Empty state row when no applicants are found
            <TableRow>
              <TableCell colSpan={10} className="text-center text-gray-500">
                No applicants found for this job yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default ApplicantsTable;
