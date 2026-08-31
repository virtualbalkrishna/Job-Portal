/* ============================================================
   ResumeAnalysisPage Component (Main Page)
   ============================================================
   Purpose:
     Orchestrates the entire resume analysis workflow:
       1) Upload a resume file via ResumeUpload
       2) Display a loading spinner during AI analysis
       3) Show comprehensive analysis results
   
   State (local):
     - uploading     : tracks the file-upload network request
     - analyses      : array of past analyses fetched from the API
     - showHistory   : toggles the history panel visibility
   
   State (Redux - resumeSlice):
     - loading         : general loading flag (e.g. history fetch)
     - analyzing       : true while the AI analysis request is in-flight
     - currentAnalysis : the analysis result object (null initially)
     - error           : error message string
   
   Key flows:
     handleUpload(file) -> uploads file, then triggers AI analysis,
                           stores the result in Redux
     handleRefreshHistory() -> fetches all past analyses
     handleViewAnalysis(analysis) -> loads a specific past analysis
     handleDeleteAnalysis(id) -> deletes a history entry
   ============================================================ */

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import axios from "axios";
import Navbar from "../components_lite/Navbar";
import Footer from "../components_lite/Footer";
import ResumeUpload from "./ResumeUpload";
import AnalysisLoading from "./AnalysisLoading";
import AtsScoreCard from "./AtsScoreCard";
import SkillsCard from "./SkillsCard";
import StrengthsWeaknessesCard from "./StrengthsWeaknessesCard";
import RecommendationsCard from "./RecommendationsCard";
import RecommendedJobsCard from "./RecommendedJobsCard";
import { RESUME_API_ENDPOINT } from "@/utils/data";
import {
  setLoading,
  setAnalyzing,
  setError,
  setAnalysisId,
  setCurrentAnalysis,
  clearAnalysis,
} from "@/redux/resumeSlice";
import { importAnalysisToBuilder } from "@/utils/resumeImportFromAnalysis";
import { resumeTemplates } from "@/utils/resumeTemplates";
import { FileText, RefreshCw, Calendar, CheckCircle, XCircle, Trash2, FileEdit } from "lucide-react";
import { Button } from "../ui/button";
import { setUser } from "@/redux/authSlice";
import TokenAlertModal from "../components_lite/TokenAlertModal";

/* StatusBadge: small pill showing the status of a past analysis
   (pending / processing / completed / failed) with appropriate colors. */
const StatusBadge = ({ status }) => {
  const map = {
    pending: { label: "Pending", color: "bg-yellow-100 text-yellow-700" },
    processing: { label: "Processing", color: "bg-blue-100 text-blue-700" },
    completed: { label: "Completed", color: "bg-green-100 text-green-700" },
    failed: { label: "Failed", color: "bg-red-100 text-red-700" },
  };
  const s = map[status] || map.pending;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${s.color}`}>
      {status === "completed" && <CheckCircle className="h-3 w-3" />}
      {status === "failed" && <XCircle className="h-3 w-3" />}
      {s.label}
    </span>
  );
};

const ResumeAnalysisPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { loading, analyzing, currentAnalysis, error } = useSelector((s) => s.resume);
  const [uploading, setUploading] = useState(false);
  const [analyses, setAnalyses] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);

  /* requireAuth: guard that redirects to /login if not authenticated */
  const requireAuth = () => {
    if (!user) {
      toast.error("Please login to use this feature");
      navigate("/login");
      return false;
    }
    return true;
  };

  /* ---------- Upload + Analyze ---------- */
  const handleUpload = (file) => {
    if (!requireAuth()) return;
    setPendingFile(file);
    setIsTokenModalOpen(true);
  };

  const confirmAnalysis = async () => {
    if (!pendingFile) return;
    setIsTokenModalOpen(false);
    setUploading(true);
    dispatch(setError(null));
    try {
      // Step 1: Upload the file to get an analysisId
      const formData = new FormData();
      formData.append("file", pendingFile);
      const uploadRes = await axios.post(
        `${RESUME_API_ENDPOINT}/upload`,
        formData,
        { withCredentials: true }
      );
      const { analysisId } = uploadRes.data;
      dispatch(setAnalysisId(analysisId));

      // Step 2: Trigger AI analysis using the analysisId
      dispatch(setAnalyzing(true));
      const analyzeRes = await axios.post(
        `${RESUME_API_ENDPOINT}/analyze`,
        { analysisId },
        { withCredentials: true }
      );
      dispatch(setCurrentAnalysis(analyzeRes.data.data));
      if (analyzeRes.data.user) {
        dispatch(setUser(analyzeRes.data.user));
      }
      toast.success("Resume analysis completed!");
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to analyze resume";
      dispatch(setError(msg));
      toast.error(msg);
    } finally {
      setUploading(false);
      dispatch(setAnalyzing(false));
      setPendingFile(null);
    }
  };

  /* ---------- History management ---------- */
  const handleRefreshHistory = async () => {
    try {
      dispatch(setLoading(true));
      const res = await axios.get(`${RESUME_API_ENDPOINT}/analyses`, {
        withCredentials: true,
      });
      setAnalyses(res.data.data || []);
      setShowHistory(true);
    } catch {
      toast.error("Failed to fetch history");
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleDeleteAnalysis = async (e, id) => {
    e.stopPropagation();
    if (!confirm("Delete this analysis history?")) return;
    try {
      await axios.delete(`${RESUME_API_ENDPOINT}/analyses/${id}`, {
        withCredentials: true,
      });
      setAnalyses((prev) => prev.filter((a) => a._id !== id));
      toast.success("Analysis deleted");
    } catch {
      toast.error("Failed to delete analysis");
    }
  };

  const handleViewAnalysis = async (analysis) => {
    try {
      dispatch(setLoading(true));
      const res = await axios.get(`${RESUME_API_ENDPOINT}/result/${analysis._id}`, {
        withCredentials: true,
      });
      dispatch(setCurrentAnalysis(res.data.data));
      setShowHistory(false);
    } catch {
      toast.error("Failed to load analysis details");
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleNewAnalysis = () => {
    dispatch(clearAnalysis());
  };

  /* Import the current analysis into the Resume Builder */
  const handleImportToBuilder = () => {
    if (!data) return;
    const templateId = resumeTemplates[0]?.id || "classic-blue";
    const newId = importAnalysisToBuilder(data, templateId);
    if (newId) {
      toast.success("Imported to Resume Builder — now edit & download!");
      navigate(`/resume-builder/edit/${templateId}?resumeId=${newId}`);
    } else {
      toast.error("Failed to import analysis data");
    }
  };

  /* Determine whether to show the results section */
  const data = currentAnalysis;
  const showResult = data && data.status === "completed";

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-indigo-700 sm:text-4xl">
              AI Resume Analysis
            </h1>
            <p className="mt-1 text-gray-600">
              Upload your resume for AI-powered ATS scoring, skill analysis, and job matching
            </p>
          </div>
          <div className="flex items-center gap-3">
            {data && (
              <>
                <Button variant="outline" size="sm" onClick={handleImportToBuilder}>
                  <FileEdit className="mr-1 h-4 w-4" />
                  Edit in Builder
                </Button>
                <Button variant="outline" size="sm" onClick={handleNewAnalysis}>
                  <RefreshCw className="mr-1 h-4 w-4" />
                  New Analysis
                </Button>
              </>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefreshHistory}
              disabled={loading}
            >
              <FileText className="mr-1 h-4 w-4" />
              My History ({analyses.length})
            </Button>
          </div>
        </div>

        {/* Global error banner */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* History modal: clickable list of past analyses */}
        {showHistory && analyses.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-500">
              Analysis History
            </h3>
            <div className="space-y-2">
              {analyses.map((a) => (
                <div
                  key={a._id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleViewAnalysis(a)}
                  onKeyDown={(e) => e.key === "Enter" && handleViewAnalysis(a)}
                  className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-100 p-3 transition hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {a.resumeOriginalName || "Resume"}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-gray-500">
                        <Calendar className="h-3 w-3" />
                        {new Date(a.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {a.atsScore > 0 && (
                      <span className="text-sm font-bold text-indigo-600">
                        {a.atsScore}/100
                      </span>
                    )}
                    <StatusBadge status={a.status} />
                    <button
                      onClick={(e) => handleDeleteAnalysis(e, a._id)}
                      className="rounded p-1 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Empty history state */}
        {showHistory && analyses.length === 0 && !loading && (
          <div className="mb-8 rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
            No analyses yet. Upload your first resume to get started.
          </div>
        )}

        {/* Animated transition between loading / upload / results */}
        <AnimatePresence mode="wait">
          {analyzing && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <AnalysisLoading />
            </motion.div>
          )}

          {!analyzing && !showResult && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mx-auto max-w-2xl"
            >
              <ResumeUpload onUpload={handleUpload} uploading={uploading} />
            </motion.div>
          )}

          {showResult && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Candidate Name */}
              {data.fullName && (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-lg font-bold text-white">
                      {data.fullName.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-indigo-900">{data.fullName}</h2>
                      <p className="text-sm text-indigo-600">{data.careerLevel || "Candidate"}</p>
                    </div>
                    {data.resumeOriginalName && (
                      <span className="ml-auto text-xs text-gray-400">
                        {data.resumeOriginalName}
                      </span>
                    )}
                  </div>
                </div>
              )}
              {!data.fullName && data.resumeOriginalName && (
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <p className="text-sm text-gray-500">
                    File: <span className="font-medium text-gray-700">{data.resumeOriginalName}</span>
                  </p>
                </div>
              )}

              {/* Professional Summary + Career Level */}
              {data.summary && (
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                  <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-500">
                    Professional Summary
                  </h3>
                  <p className="text-sm leading-relaxed text-gray-700">{data.summary}</p>
                  {data.careerLevel && (
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-400">Career Level:</span>
                      <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                        {data.careerLevel}
                      </span>
                      {data.experience?.years && (
                        <span className="text-xs text-gray-400">
                          ({data.experience.years} years - {data.experience.rating})
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ATS Score - circular gauge + breakdown bars */}
              <AtsScoreCard
                atsScore={data.atsScore}
                atsBreakdown={data.atsBreakdown}
              />

              {/* Strengths & Weaknesses - side-by-side cards */}
              <StrengthsWeaknessesCard
                strengths={data.strengths}
                weaknesses={data.weaknesses}
              />

              {/* Skills grouped by category (languages, frameworks, etc.) */}
              <SkillsCard skills={data.skills} />

              {/* Missing Skills (red badges) */}
              {data.missingSkills?.length > 0 && (
                <div className="rounded-xl border border-red-200 bg-white p-6 shadow-sm">
                  <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-500">
                    Missing Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {data.missingSkills.map((s, i) => (
                      <span
                        key={i}
                        className="rounded-md bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Education list */}
              {data.education?.length > 0 && (
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                  <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-500">
                    Education
                  </h3>
                  <ul className="space-y-1">
                    {data.education.map((e, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                        {e}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Certifications list */}
              {data.certifications?.length > 0 && (
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                  <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-500">
                    Certifications
                  </h3>
                  <ul className="space-y-1">
                    {data.certifications.map((c, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Projects list */}
              {data.projects?.length > 0 && (
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                  <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-500">
                    Projects
                  </h3>
                  <ul className="space-y-1">
                    {data.projects.map((p, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Improvement Recommendations (numbered list) */}
              <RecommendationsCard recommendations={data.recommendations} />

              {/* Job matches sorted by match percentage */}
              <RecommendedJobsCard jobs={data.recommendedJobs} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <TokenAlertModal
        isOpen={isTokenModalOpen}
        onClose={() => {
          setIsTokenModalOpen(false);
          setPendingFile(null);
        }}
        onConfirm={confirmAnalysis}
        cost={10}
        actionName="AI Resume Analysis"
        user={user}
      />
      <Footer />
    </div>
  );
};

export default ResumeAnalysisPage;
