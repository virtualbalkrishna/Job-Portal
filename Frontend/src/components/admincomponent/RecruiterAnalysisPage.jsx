import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import axios from "axios";
import Navbar from "../components_lite/Navbar";
import Footer from "../components_lite/Footer";
import { APPLICATION_API_ENDPOINT } from "@/utils/data";
import { downloadResume, getResumeProxyUrl } from "@/utils/downloadResume";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import AtsScoreCard from "../resumeanalysis/AtsScoreCard";
import StrengthsWeaknessesCard from "../resumeanalysis/StrengthsWeaknessesCard";
import RecommendationsCard from "../resumeanalysis/RecommendationsCard";
import {
  Sparkles, CheckCheck, AlertTriangle, FileText, Download, Mail,
  Phone, User, CalendarDays, CheckCircle2, XCircle, Clock, ArrowLeft,
  Loader2, Briefcase, Target, TrendingUp, Award, BookOpen, Code2,
  Star, Shield, Zap, GraduationCap, FolderOpen, RefreshCw, BadgeCheck,
  Activity, BarChart3, ChevronDown, ChevronUp,
} from "lucide-react";

/* ─── helpers ─────────────────────────────────────────────────────── */
const getInitials = (name) => {
  if (!name) return "?";
  return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
};

const scoreColor = (s) => {
  if (s >= 80) return { text: "#15803d", bg: "#dcfce7", ring: "#bbf7d0" };
  if (s >= 60) return { text: "#a16207", bg: "#fef9c3", ring: "#fde68a" };
  if (s >= 40) return { text: "#ea580c", bg: "#ffedd5", ring: "#fed7aa" };
  return { text: "#dc2626", bg: "#fee2e2", ring: "#fecaca" };
};

const recBadge = (rec) => {
  if (rec === "select") return { label: "RECOMMEND SELECT", bg: "#dcfce7", color: "#15803d", icon: <CheckCircle2 size={14} />, dotColor: "#22c55e" };
  if (rec === "reject") return { label: "RECOMMEND REJECT", bg: "#fee2e2", color: "#dc2626", icon: <XCircle size={14} />, dotColor: "#ef4444" };
  return { label: "RECOMMEND REVIEW", bg: "#fef9c3", color: "#a16207", icon: <Clock size={14} />, dotColor: "#eab308" };
};

const statusBadge = (s) => {
  if (s === "accepted") return { label: "Accepted", bg: "#dcfce7", color: "#15803d" };
  if (s === "rejected") return { label: "Rejected", bg: "#fee2e2", color: "#dc2626" };
  return { label: "Pending", bg: "#fef9c3", color: "#a16207" };
};

/* ─── CircularScore ─── */
const CircularScore = ({ score = 0, size = 140, label = "Match" }) => {
  const radius = size * 0.38;
  const strokeWidth = size * 0.075;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const c = scoreColor(score);
  const qualityLabel = score >= 80 ? "Excellent" : score >= 60 ? "Good" : score >= 40 ? "Fair" : "Low";

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#f1f5f9" strokeWidth={strokeWidth} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke={c.text} strokeWidth={strokeWidth}
          strokeLinecap="round" strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.6, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-extrabold leading-none" style={{ color: c.text, fontSize: size * 0.24 }}>{score}</span>
        <span className="text-gray-400 font-medium" style={{ fontSize: size * 0.08 }}>out of 100</span>
        <span className="mt-1 rounded-full px-2 py-0.5 font-bold" style={{ backgroundColor: c.bg, color: c.text, fontSize: size * 0.075 }}>
          {qualityLabel}
        </span>
      </div>
    </div>
  );
};

/* ─── AnimatedBar ─── */
const AnimatedBar = ({ label, value = 0, color = "#6366f1", delay = 0 }) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between text-sm">
      <span className="font-medium text-gray-600">{label}</span>
      <span className="font-bold" style={{ color: value >= 75 ? "#15803d" : value >= 50 ? "#a16207" : "#dc2626" }}>{value}%</span>
    </div>
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 1, delay, ease: "easeOut" }}
      />
    </div>
  </div>
);

/* ─── StatCard ─── */
const StatCard = ({ icon, label, value, subvalue, bg, color, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="rounded-xl border p-4 shadow-sm flex items-start gap-3"
    style={{ background: bg, borderColor: color + "33" }}
  >
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg" style={{ background: color + "22" }}>
      <span style={{ color }}>{icon}</span>
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{label}</p>
      <p className="mt-0.5 text-xl font-extrabold" style={{ color }}>{value}</p>
      {subvalue && <p className="text-xs text-gray-500 mt-0.5 truncate">{subvalue}</p>}
    </div>
  </motion.div>
);

/* ─── SectionCard ─── */
const SectionCard = ({ title, icon, accent = "#6366f1", children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <button
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors"
      >
        <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-gray-500">
          <span style={{ color: accent }}>{icon}</span>
          {title}
        </h3>
        {open ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="border-t border-gray-100"
          >
            <div className="p-5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ─── SkillChip ─── */
const SkillChip = ({ label, matched, missing, neutral }) => {
  let cls = "rounded-md px-2.5 py-1 text-xs font-medium ";
  if (matched) cls += "bg-green-50 text-green-700 border border-green-200";
  else if (missing) cls += "bg-red-50 text-red-700 border border-red-200";
  else cls += "bg-indigo-50 text-indigo-700 border border-indigo-200";
  return <span className={cls}>{label}</span>;
};

/* ═══════════════════════════════════════════════════════════════════ */
const RecruiterAnalysisPage = () => {
  const { applicationId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState(null);
  const [application, setApplication] = useState(null);
  const [job, setJob] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [resumeAnalysis, setResumeAnalysis] = useState(null);

  useEffect(() => {
    if (applicationId) loadAllData();
  }, [applicationId]);

  const loadAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [appRes, analysisRes] = await Promise.allSettled([
        axios.get(`${APPLICATION_API_ENDPOINT}/${applicationId}/applicants`, { withCredentials: true }),
        axios.get(`${APPLICATION_API_ENDPOINT}/analyze/${applicationId}`, { withCredentials: true }),
      ]);

      if (appRes.status === "fulfilled" && appRes.value.data?.success) {
        const jobData = appRes.value.data.job;
        setJob(jobData);
        const app = jobData.applications?.find((a) => a._id === applicationId);
        if (app) setApplication(app);
      } else {
        const msg = appRes.reason?.response?.data?.message || "Failed to load application data";
        setError(msg);
        toast.error(msg);
        if (appRes.reason?.response?.status === 403) navigate("/admin/jobs");
        setLoading(false);
        return;
      }

      if (analysisRes.status === "fulfilled" && analysisRes.value.data.success) {
        setAnalysis(analysisRes.value.data.analysis);
        setResumeAnalysis(analysisRes.value.data.resumeAnalysis || null);
      }
    } catch (err) {
      setError("Failed to load data");
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const runAnalysis = async () => {
    setAnalyzing(true);
    try {
      const res = await axios.get(
        `${APPLICATION_API_ENDPOINT}/analyze/${applicationId}`,
        { withCredentials: true }
      );
      if (res.data.success) {
        setAnalysis(res.data.analysis);
        setResumeAnalysis(res.data.resumeAnalysis || null);
        toast.success("AI analysis completed successfully!");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Analysis failed");
    } finally {
      setAnalyzing(false);
    }
  };

  const updateStatus = async (newStatus) => {
    setUpdatingStatus(true);
    try {
      const res = await axios.post(
        `${APPLICATION_API_ENDPOINT}/status/${applicationId}/update`,
        { status: newStatus },
        { withCredentials: true }
      );
      if (res.data.success) {
        setApplication((prev) => ({ ...prev, status: newStatus }));
        toast.success(`Application status updated to ${newStatus}`);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  /* ─── derived ─── */
  const profile = application?.applicant?.profile || {};
  const skills = profile?.skills || [];
  const applicant = application?.applicant || {};
  const hasAnalysis = analysis?.matchScore > 0;
  const badge = hasAnalysis ? recBadge(analysis?.recommendation) : null;
  const sb = statusBadge(application?.status);
  const matchColors = hasAnalysis ? scoreColor(analysis.matchScore) : null;

  /* ─── Loading ─── */
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <div className="relative">
            <div className="h-16 w-16 rounded-full border-4 border-indigo-100" />
            <Loader2 className="h-16 w-16 animate-spin text-indigo-600 absolute inset-0" />
          </div>
          <p className="text-sm font-medium text-gray-500 animate-pulse">Loading candidate data…</p>
        </div>
      </div>
    );
  }

  /* ─── Error ─── */
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="mx-auto max-w-4xl px-4 py-20 text-center">
          <XCircle className="mx-auto h-12 w-12 text-red-400" />
          <p className="mt-4 text-red-600 font-medium">{error}</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate(-1)}>
            <ArrowLeft className="mr-1 h-4 w-4" /> Go Back
          </Button>
        </div>
      </div>
    );
  }

  /* ─── Main Render ─── */
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-50">
      <Navbar />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">

        {/* ── Page Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-gray-200 shadow-sm hover:bg-gray-50 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 text-gray-500" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-indigo-500" />
                AI Candidate Analysis
              </h1>
              <p className="mt-0.5 text-sm text-gray-500">
                {job?.title
                  ? `Analyzing applicant for "${job.title}" at ${job.company?.name || "your company"}`
                  : "AI-powered candidate match analysis"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={runAnalysis}
              disabled={analyzing}
              className="border-indigo-200 text-indigo-600 hover:bg-indigo-50"
            >
              {analyzing ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="mr-1.5 h-3.5 w-3.5" />}
              {analyzing ? "Analyzing…" : hasAnalysis ? "Re-analyze" : "Run AI Analysis"}
            </Button>
            {profile?.resume && (
              <>
                <a
                  href={getResumeProxyUrl(profile.resume, profile?.resumeOriginalName || `${applicant?.fullname}_Resume.pdf`, "inline")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 shadow-sm hover:bg-gray-50 transition-colors"
                >
                  <FileText size={13} /> View Resume
                </a>
                <button
                  onClick={() => downloadResume(profile.resume, profile?.resumeOriginalName || `${applicant?.fullname}_Resume.pdf`)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 shadow-sm hover:bg-gray-50 transition-colors"
                >
                  <Download size={13} /> Download
                </button>
              </>
            )}
          </div>
        </motion.div>

        {/* ── Candidate Hero Card ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mb-6 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 p-6 shadow-lg text-white overflow-hidden relative"
        >
          {/* decorative circles */}
          <div className="pointer-events-none absolute -top-10 -right-10 h-48 w-48 rounded-full bg-white/5" />
          <div className="pointer-events-none absolute -bottom-6 -left-6 h-32 w-32 rounded-full bg-white/5" />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar className="h-20 w-20 ring-4 ring-white/30 shrink-0">
              <AvatarImage src={profile?.profilePhoto} alt={applicant?.fullname} />
              <AvatarFallback className="bg-indigo-500 text-white text-2xl font-bold">
                {getInitials(applicant?.fullname)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-extrabold">{applicant?.fullname || "N/A"}</h2>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold"
                  style={{ background: sb.bg, color: sb.color }}
                >
                  {sb.label}
                </span>
              </div>

              <p className="mt-1 flex items-center gap-1.5 text-indigo-200 text-sm">
                <User size={13} /> {applicant?.role || "Applicant"}
                {resumeAnalysis?.careerLevel && (
                  <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs font-semibold text-white">
                    {resumeAnalysis.careerLevel}
                    {resumeAnalysis?.experience?.years && ` · ${resumeAnalysis.experience.years} yrs`}
                  </span>
                )}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-indigo-200">
                {applicant?.email && (
                  <span className="flex items-center gap-1"><Mail size={12} /> {applicant.email}</span>
                )}
                {applicant?.phoneNumber && (
                  <span className="flex items-center gap-1"><Phone size={12} /> {applicant.phoneNumber}</span>
                )}
                {application?.createdAt && (
                  <span className="flex items-center gap-1">
                    <CalendarDays size={12} /> Applied: {new Date(application.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                  </span>
                )}
                {profile?.resumeOriginalName && (
                  <span className="flex items-center gap-1"><FileText size={12} /> {profile.resumeOriginalName}</span>
                )}
              </div>
            </div>

            {/* Match score ring on hero card */}
            {hasAnalysis && (
              <div className="flex flex-col items-center gap-1 shrink-0">
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-full border-4 font-extrabold text-2xl"
                  style={{ borderColor: matchColors.ring, background: matchColors.bg, color: matchColors.text }}
                >
                  {analysis.matchScore}%
                </div>
                <span className="text-xs font-semibold text-indigo-200">Match Score</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* ── Summary Stats ── */}
        {hasAnalysis && (
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard
              icon={<Target size={18} />}
              label="Overall Match"
              value={`${analysis.matchScore}%`}
              subvalue={badge?.label}
              bg={matchColors.bg}
              color={matchColors.text}
              delay={0.1}
            />
            <StatCard
              icon={<BarChart3 size={18} />}
              label="ATS Score"
              value={resumeAnalysis?.atsScore ? `${resumeAnalysis.atsScore}/100` : "N/A"}
              subvalue={resumeAnalysis?.atsScore >= 80 ? "Excellent" : resumeAnalysis?.atsScore >= 60 ? "Good" : resumeAnalysis?.atsScore ? "Needs Work" : "No resume analysis"}
              bg="#eef2ff"
              color="#6366f1"
              delay={0.15}
            />
            <StatCard
              icon={badge?.icon || <Sparkles size={18} />}
              label="AI Recommendation"
              value={analysis.recommendation?.toUpperCase() || "—"}
              subvalue={analysis.recommendationReason?.slice(0, 50) + "…"}
              bg={badge?.bg || "#fef9c3"}
              color={badge?.color || "#a16207"}
              delay={0.2}
            />
            <StatCard
              icon={<Activity size={18} />}
              label="Application Status"
              value={sb.label}
              subvalue={`Skills: ${analysis.skillMatch}% · Exp: ${analysis.experienceMatch}%`}
              bg={sb.bg}
              color={sb.color}
              delay={0.25}
            />
          </div>
        )}

        {/* ── No Analysis CTA ── */}
        <AnimatePresence>
          {!hasAnalysis && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-6 rounded-2xl border-2 border-dashed border-indigo-200 bg-white p-12 text-center shadow-sm"
            >
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
                <Sparkles className="h-8 w-8 text-indigo-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">No AI Analysis Yet</h3>
              <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
                Run AI Analysis to get a detailed match report — skills comparison, experience evaluation, ATS score, and hiring recommendation.
              </p>
              <Button
                onClick={runAnalysis}
                disabled={analyzing}
                className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white px-8"
              >
                {analyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                {analyzing ? "Analyzing…" : "Run AI Analysis"}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Main Content Grid ── */}
        <div className="space-y-5">

          {/* ─ ATS Score Section ─ */}
          {resumeAnalysis?.atsScore > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <SectionCard title="ATS Score" icon={<BarChart3 size={15} />} accent="#6366f1">
                <AtsScoreCard
                  atsScore={resumeAnalysis.atsScore}
                  atsBreakdown={resumeAnalysis.atsBreakdown}
                />
              </SectionCard>
            </motion.div>
          )}

          {/* ─ AI Match Analysis ─ */}
          {hasAnalysis && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
              <SectionCard title="AI Match Analysis" icon={<Sparkles size={15} />} accent="#8b5cf6">
                {/* Recommendation banner */}
                <div
                  className="mb-5 flex items-center gap-3 rounded-xl p-4"
                  style={{ background: badge.bg }}
                >
                  <span style={{ color: badge.color }}>{badge.icon}</span>
                  <div>
                    <p className="text-sm font-bold" style={{ color: badge.color }}>{badge.label}</p>
                    {analysis.recommendationReason && (
                      <p className="text-xs mt-0.5 text-gray-500">{analysis.recommendationReason}</p>
                    )}
                  </div>
                  <div className="ml-auto">
                    <CircularScore score={analysis.matchScore} size={90} />
                  </div>
                </div>

                {/* Match bars */}
                <div className="space-y-4 mb-5">
                  <AnimatedBar label="Skills Match" value={analysis.skillMatch} color="#6366f1" delay={0.1} />
                  <AnimatedBar label="Experience Match" value={analysis.experienceMatch} color="#10b981" delay={0.2} />
                  <AnimatedBar label="Education Match" value={analysis.educationMatch} color="#f59e0b" delay={0.3} />
                </div>

                {/* Matched vs Missing skills */}
                <div className="grid gap-4 sm:grid-cols-2">
                  {analysis.matchedSkills?.length > 0 && (
                    <div className="rounded-xl bg-green-50 p-4 border border-green-200">
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-green-700">
                        <CheckCheck size={13} /> Matched Skills ({analysis.matchedSkills.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {analysis.matchedSkills.map((s, i) => (
                          <SkillChip key={i} label={s} matched />
                        ))}
                      </div>
                    </div>
                  )}
                  {analysis.missingSkills?.length > 0 && (
                    <div className="rounded-xl bg-red-50 p-4 border border-red-200">
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-700">
                        <AlertTriangle size={13} /> Missing Skills ({analysis.missingSkills.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {analysis.missingSkills.map((s, i) => (
                          <SkillChip key={i} label={s} missing />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </SectionCard>
            </motion.div>
          )}

          {/* ─ Professional Summary ─ */}
          {resumeAnalysis?.summary && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }}>
              <SectionCard title="Professional Summary" icon={<User size={15} />} accent="#0ea5e9">
                <p className="text-sm leading-relaxed text-gray-700">{resumeAnalysis.summary}</p>
                {resumeAnalysis.careerLevel && (
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <span className="text-xs font-medium text-gray-400">Career Level:</span>
                    <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {resumeAnalysis.careerLevel}
                    </span>
                    {resumeAnalysis.experience?.years && (
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                        {resumeAnalysis.experience.years} years exp · {resumeAnalysis.experience.rating || "Average"}
                      </span>
                    )}
                  </div>
                )}
              </SectionCard>
            </motion.div>
          )}

          {/* ─ Skills from Resume Analysis ─ */}
          {resumeAnalysis?.skills && Object.keys(resumeAnalysis.skills).length > 0 && (() => {
            const skillGroups = [
              { title: "Programming Languages", key: "programmingLanguages", color: "bg-indigo-100 text-indigo-700" },
              { title: "Frameworks", key: "frameworks", color: "bg-violet-100 text-violet-700" },
              { title: "Libraries", key: "libraries", color: "bg-cyan-100 text-cyan-700" },
              { title: "Databases", key: "databases", color: "bg-emerald-100 text-emerald-700" },
              { title: "Tools", key: "tools", color: "bg-amber-100 text-amber-700" },
              { title: "Cloud", key: "cloud", color: "bg-rose-100 text-rose-700" },
              { title: "Soft Skills", key: "softSkills", color: "bg-gray-100 text-gray-700" },
            ].filter((g) => resumeAnalysis.skills[g.key]?.length > 0);
            if (!skillGroups.length) return null;
            return (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }}>
                <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                  <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100 bg-gray-50">
                    <Code2 size={15} className="text-emerald-500" />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500">Skills from Resume</h3>
                  </div>
                  <div className="p-5 space-y-4">
                    {skillGroups.map((g) => (
                      <div key={g.key} className="space-y-2">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400">{g.title}</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {resumeAnalysis.skills[g.key].map((skill, i) => (
                            <span key={i} className={`rounded-md px-2.5 py-1 text-xs font-medium ${g.color}`}>{skill}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })()}

          {/* ─ Profile Skills ─ */}
          {skills.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}>
              <SectionCard title="Profile Skills" icon={<Star size={15} />} accent="#f59e0b">
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, i) => {
                    const isMatched = hasAnalysis && analysis.matchedSkills?.some(
                      (ms) => ms.toLowerCase() === skill.toLowerCase() || skill.toLowerCase().includes(ms.toLowerCase())
                    );
                    const isMissing = hasAnalysis && analysis.missingSkills?.some(
                      (ms) => ms.toLowerCase() === skill.toLowerCase()
                    );
                    return (
                      <SkillChip key={i} label={skill} matched={isMatched} missing={false} neutral={!isMatched} />
                    );
                  })}
                </div>
                {skills.length > 0 && hasAnalysis && (
                  <p className="mt-3 text-xs text-gray-400">
                    <span className="inline-block h-2 w-2 rounded-full bg-green-400 mr-1" />Green = matched with job requirements
                    <span className="inline-block h-2 w-2 rounded-full bg-indigo-400 ml-3 mr-1" />Blue = profile skills not in requirements
                  </p>
                )}
              </SectionCard>
            </motion.div>
          )}

          {/* ─ Strengths & Weaknesses ─ */}
          {(resumeAnalysis?.strengths?.length > 0 || resumeAnalysis?.weaknesses?.length > 0) && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100 bg-gray-50">
                  <Shield size={15} className="text-violet-500" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500">Strengths &amp; Weaknesses</h3>
                </div>
                <div className="p-5">
                  <StrengthsWeaknessesCard
                    strengths={resumeAnalysis.strengths}
                    weaknesses={resumeAnalysis.weaknesses}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* ─ Education ─ */}
          {resumeAnalysis?.education?.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }}>
              <SectionCard title="Education" icon={<GraduationCap size={15} />} accent="#3b82f6">
                <ul className="space-y-2">
                  {resumeAnalysis.education.map((e, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-indigo-400" />
                      {e}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            </motion.div>
          )}

          {/* ─ Certifications ─ */}
          {resumeAnalysis?.certifications?.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}>
              <SectionCard title="Certifications" icon={<Award size={15} />} accent="#f59e0b">
                <ul className="space-y-2">
                  {resumeAnalysis.certifications.map((c, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                      <BadgeCheck size={15} className="mt-0.5 shrink-0 text-amber-500" />
                      {c}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            </motion.div>
          )}

          {/* ─ Projects ─ */}
          {resumeAnalysis?.projects?.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.26 }}>
              <SectionCard title="Projects" icon={<FolderOpen size={15} />} accent="#06b6d4">
                <ul className="space-y-2">
                  {resumeAnalysis.projects.map((p, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                      <Zap size={14} className="mt-0.5 shrink-0 text-cyan-500" />
                      {p}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            </motion.div>
          )}

          {/* ─ Bio ─ */}
          {profile?.bio && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}>
              <SectionCard title="Candidate Bio" icon={<BookOpen size={15} />} accent="#64748b">
                <p className="text-sm leading-relaxed text-gray-700">{profile.bio}</p>
              </SectionCard>
            </motion.div>
          )}

          {/* ─ Improvement Recommendations ─ */}
          {resumeAnalysis?.recommendations?.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100 bg-gray-50">
                  <TrendingUp size={15} className="text-pink-500" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500">Resume Improvement Suggestions</h3>
                </div>
                <div className="p-5">
                  <RecommendationsCard recommendations={resumeAnalysis.recommendations} />
                </div>
              </div>
            </motion.div>
          )}

          {/* ─ Missing Skills from Resume ─ */}
          {resumeAnalysis?.missingSkills?.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }}>
              <SectionCard title="Skills to Develop" icon={<AlertTriangle size={15} />} accent="#ef4444" defaultOpen={false}>
                <p className="mb-3 text-xs text-gray-500">Skills that are generally expected but not found in the candidate's resume</p>
                <div className="flex flex-wrap gap-2">
                  {resumeAnalysis.missingSkills.map((s, i) => (
                    <SkillChip key={i} label={s} missing />
                  ))}
                </div>
              </SectionCard>
            </motion.div>
          )}

          {/* ─ Job Requirements ─ */}
          {job?.requirements?.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.34 }}>
              <SectionCard title="Job Requirements" icon={<Briefcase size={15} />} accent="#475569">
                <div className="mb-3 flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-800">{job.title}</span>
                  {job.company?.name && (
                    <span className="text-xs text-gray-400">@ {job.company.name}</span>
                  )}
                  <div className="ml-auto flex items-center gap-3 text-xs text-gray-400">
                    {job.experience !== undefined && (
                      <span className="rounded-full bg-gray-100 px-2.5 py-1 font-medium text-gray-600">
                        {job.experience}+ yrs exp
                      </span>
                    )}
                    {job.jobType && (
                      <span className="rounded-full bg-indigo-50 px-2.5 py-1 font-medium text-indigo-600">
                        {job.jobType}
                      </span>
                    )}
                  </div>
                </div>

                {/* Requirements with match indicator */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {job.requirements.map((r, i) => {
                    const reqNorm = r.toLowerCase();
                    const isMatched = hasAnalysis && analysis.matchedSkills?.some(
                      (ms) => reqNorm.includes(ms.toLowerCase()) || ms.toLowerCase().includes(reqNorm)
                    );
                    return (
                      <span
                        key={i}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium border ${
                          isMatched
                            ? "bg-green-50 text-green-700 border-green-200"
                            : "bg-gray-100 text-gray-700 border-gray-200"
                        }`}
                      >
                        {isMatched && <CheckCircle2 size={10} />}
                        {r}
                      </span>
                    );
                  })}
                </div>

                {hasAnalysis && (
                  <p className="text-xs text-gray-400">
                    <span className="inline-block h-2 w-2 rounded-full bg-green-400 mr-1" />
                    Green = candidate has this skill
                  </p>
                )}

                {job.description && (
                  <div className="mt-4 rounded-lg bg-gray-50 p-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Job Description</p>
                    <p className="text-xs text-gray-600 leading-relaxed line-clamp-4">{job.description}</p>
                  </div>
                )}
              </SectionCard>
            </motion.div>
          )}

          {/* ─ Recruiter Action Panel ─ */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.36 }}>
            <div className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-r from-indigo-50 to-violet-50 p-6 shadow-sm">
              <h3 className="mb-1 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-indigo-700">
                <CheckCircle2 size={15} /> Hiring Decision
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                Update the application status based on your review
                {hasAnalysis && ` · AI recommends: `}
                {hasAnalysis && (
                  <span className="font-semibold" style={{ color: badge.color }}>{analysis.recommendation?.toUpperCase()}</span>
                )}
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  disabled={updatingStatus || application?.status === "accepted"}
                  onClick={() => updateStatus("accepted")}
                  className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md"
                >
                  <CheckCircle2 size={15} />
                  {application?.status === "accepted" ? "✓ Accepted" : "Accept Candidate"}
                </button>
                <button
                  disabled={updatingStatus || application?.status === "pending"}
                  onClick={() => updateStatus("pending")}
                  className="flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md"
                >
                  <Clock size={15} />
                  {application?.status === "pending" ? "● Pending" : "Mark as Pending"}
                </button>
                <button
                  disabled={updatingStatus || application?.status === "rejected"}
                  onClick={() => updateStatus("rejected")}
                  className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md"
                >
                  <XCircle size={15} />
                  {application?.status === "rejected" ? "✗ Rejected" : "Reject Candidate"}
                </button>
                {updatingStatus && <Loader2 className="h-5 w-5 animate-spin text-indigo-500 self-center" />}
              </div>
            </div>
          </motion.div>

        </div>{/* /.space-y-5 */}
      </div>{/* /.max-w-6xl */}

      <Footer />
    </div>
  );
};

export default RecruiterAnalysisPage;
