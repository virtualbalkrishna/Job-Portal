import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { setAllApplicants } from "@/redux/applicationSlice";
import { APPLICATION_API_ENDPOINT } from "@/utils/data";
import { downloadResume, getResumeProxyUrl } from "@/utils/downloadResume";
import { motion, AnimatePresence } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import Navbar from "../components_lite/Navbar";
import Footer from "../components_lite/Footer";
import {
  Sparkles, Loader2, ArrowLeft, Users, CheckCircle2, XCircle, Clock,
  Mail, Phone, FileText, Download, CalendarDays, User, Briefcase,
  TrendingUp, Award, BookOpen, AlertTriangle, CheckCheck, Star,
  GraduationCap, FolderOpen, BadgeCheck, Zap, BarChart3, RefreshCw,
  ExternalLink, ChevronDown, ChevronUp, Target, Shield,
} from "lucide-react";

/* ─── helpers ─── */
const getInitials = (name) => {
  if (!name) return "?";
  return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
};

const scoreStyle = (s) => {
  if (s >= 80) return { text: "#15803d", bg: "#dcfce7", ring: "#bbf7d0", label: "Excellent" };
  if (s >= 60) return { text: "#a16207", bg: "#fef9c3", ring: "#fde68a", label: "Good" };
  if (s >= 40) return { text: "#ea580c", bg: "#ffedd5", ring: "#fed7aa", label: "Fair" };
  return { text: "#dc2626", bg: "#fee2e2", ring: "#fecaca", label: "Low" };
};

const recInfo = (rec) => {
  if (rec === "select") return { label: "RECOMMEND SELECT", bg: "#dcfce7", color: "#15803d", icon: <CheckCircle2 size={13} /> };
  if (rec === "reject") return { label: "RECOMMEND REJECT", bg: "#fee2e2", color: "#dc2626", icon: <XCircle size={13} /> };
  return { label: "RECOMMEND REVIEW", bg: "#fef9c3", color: "#a16207", icon: <Clock size={13} /> };
};

const statusInfo = (s) => {
  if (s === "accepted") return { label: "Selected", bg: "#dcfce7", color: "#15803d" };
  if (s === "rejected") return { label: "Rejected", bg: "#fee2e2", color: "#dc2626" };
  return { label: "Pending", bg: "#fef9c3", color: "#a16207" };
};

/* ─── Mini Animated Bar ─── */
const MiniBar = ({ label, value = 0, color = "#6366f1" }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between text-xs">
      <span className="text-gray-500 font-medium">{label}</span>
      <span className="font-bold" style={{ color: value >= 75 ? "#15803d" : value >= 50 ? "#a16207" : "#dc2626" }}>
        {value}%
      </span>
    </div>
    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
    </div>
  </div>
);

/* ─── Circular Score Ring ─── */
const ScoreRing = ({ score = 0, size = 88 }) => {
  const r = size * 0.38;
  const sw = size * 0.08;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const s = scoreStyle(score);
  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f1f5f9" strokeWidth={sw} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={s.text} strokeWidth={sw} strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center leading-none">
        <span className="font-extrabold" style={{ color: s.text, fontSize: size * 0.22 }}>{score}</span>
        <span className="text-gray-400" style={{ fontSize: size * 0.09 }}>/ 100</span>
        <span
          className="mt-1 rounded-full px-1.5 font-bold"
          style={{ background: s.bg, color: s.text, fontSize: size * 0.08 }}
        >{s.label}</span>
      </div>
    </div>
  );
};

/* ─── ApplicantCard ─── */
const ApplicantCard = ({ item, jobId, index, onStatusUpdate }) => {
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState(item?.aiAnalysis?.matchScore > 0 ? item.aiAnalysis : null);
  const [resumeAnalysis, setResumeAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [status, setStatus] = useState(item?.status || "pending");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const applicant = item?.applicant || {};
  const profile = applicant?.profile || {};
  const skills = profile?.skills || [];
  const name = applicant?.fullname || "Unknown";
  const initials = getInitials(name);
  const hasAnalysis = analysis?.matchScore > 0;
  const rec = hasAnalysis ? recInfo(analysis.recommendation) : null;
  const sc = hasAnalysis ? scoreStyle(analysis.matchScore) : null;
  const si = statusInfo(status);

  const runAnalysis = async () => {
    setAnalyzing(true);
    try {
      const res = await axios.get(`${APPLICATION_API_ENDPOINT}/analyze/${item._id}`, { withCredentials: true });
      if (res.data.success) {
        setAnalysis(res.data.analysis);
        setResumeAnalysis(res.data.resumeAnalysis || null);
        setExpanded(true);
        toast.success(`Analysis complete for ${name}`);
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
        `${APPLICATION_API_ENDPOINT}/status/${item._id}/update`,
        { status: newStatus },
        { withCredentials: true }
      );
      if (res.data.success) {
        setStatus(newStatus);
        onStatusUpdate?.(item._id, newStatus);
        toast.success(`Status updated to ${newStatus}`);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden"
    >
      {/* ── Card Header ── */}
      <div className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">

          {/* Avatar + Name block */}
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <Avatar className="h-14 w-14 shrink-0 ring-2 ring-indigo-100">
              <AvatarImage src={profile?.profilePhoto} alt={name} />
              <AvatarFallback className="bg-indigo-100 text-indigo-700 font-bold text-lg">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-gray-900">{name}</h3>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold"
                  style={{ background: si.bg, color: si.color }}
                >{si.label}</span>
                {hasAnalysis && rec && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold"
                    style={{ background: rec.bg, color: rec.color }}
                  >{rec.icon} {rec.label}</span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-gray-500 flex items-center gap-1">
                <User size={11} /> {applicant?.role || "Applicant"}
                {resumeAnalysis?.careerLevel && (
                  <span className="ml-2 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600">
                    {resumeAnalysis.careerLevel}
                    {resumeAnalysis?.experience?.years && ` · ${resumeAnalysis.experience.years} yrs`}
                  </span>
                )}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-gray-400">
                {applicant?.email && <span className="flex items-center gap-1"><Mail size={11} />{applicant.email}</span>}
                {applicant?.phoneNumber && <span className="flex items-center gap-1"><Phone size={11} />{applicant.phoneNumber}</span>}
                {item?.createdAt && (
                  <span className="flex items-center gap-1">
                    <CalendarDays size={11} />
                    Applied: {new Date(item.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Score ring + actions */}
          <div className="flex items-center gap-3 shrink-0">
            {hasAnalysis && <ScoreRing score={analysis.matchScore} size={80} />}

            <div className="flex flex-col gap-2">
              <button
                onClick={runAnalysis}
                disabled={analyzing}
                className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors shadow-sm"
              >
                {analyzing
                  ? <><Loader2 size={12} className="animate-spin" /> Analyzing…</>
                  : <><Sparkles size={12} /> {hasAnalysis ? "Re-analyze" : "AI Analyze"}</>
                }
              </button>
              <button
                onClick={() => navigate(`/admin/analysis/${item._id}`)}
                className="flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600 hover:bg-indigo-100 transition-colors"
              >
                <ExternalLink size={12} /> Full Report
              </button>
              {(profile?.resume) && (
                <div className="flex gap-1">
                  <a
                    href={getResumeProxyUrl(profile.resume, profile?.resumeOriginalName || `${name}_Resume.pdf`, "inline")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-2 py-1.5 text-[11px] font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <FileText size={11} /> View
                  </a>
                  <button
                    onClick={() => downloadResume(profile.resume, profile?.resumeOriginalName || `${name}_Resume.pdf`)}
                    className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-2 py-1.5 text-[11px] font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <Download size={11} /> DL
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Quick AI Summary (if analysis exists) ── */}
        {hasAnalysis && (
          <div className="mt-4">
            {/* Recommendation reason */}
            {analysis.recommendationReason && (
              <div
                className="mb-3 rounded-xl p-3 text-xs leading-relaxed"
                style={{ background: rec.bg, color: rec.color }}
              >
                <span className="font-bold">{rec.icon} {rec.label}: </span>
                {analysis.recommendationReason}
              </div>
            )}

            {/* 3 match bars inline */}
            <div className="grid grid-cols-3 gap-3">
              <MiniBar label="Skills Match" value={analysis.skillMatch} color="#6366f1" />
              <MiniBar label="Experience" value={analysis.experienceMatch} color="#10b981" />
              <MiniBar label="Education" value={analysis.educationMatch} color="#f59e0b" />
            </div>

            {/* Matched / Missing skills quick row */}
            <div className="mt-3 flex flex-wrap gap-2">
              {analysis.matchedSkills?.slice(0, 5).map((s, i) => (
                <span key={i} className="rounded-md bg-green-50 border border-green-200 px-2 py-0.5 text-[11px] font-semibold text-green-700">
                  ✓ {s}
                </span>
              ))}
              {analysis.missingSkills?.slice(0, 4).map((s, i) => (
                <span key={i} className="rounded-md bg-red-50 border border-red-200 px-2 py-0.5 text-[11px] font-semibold text-red-600">
                  ✗ {s}
                </span>
              ))}
              {(analysis.matchedSkills?.length > 5 || analysis.missingSkills?.length > 4) && (
                <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-500">
                  +more
                </span>
              )}
            </div>
          </div>
        )}

        {/* ── Expand toggle ── */}
        {hasAnalysis && (
          <button
            onClick={() => setExpanded((p) => !p)}
            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-gray-200 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-50 transition-colors"
          >
            {expanded ? <><ChevronUp size={13} /> Hide Full Analysis</> : <><ChevronDown size={13} /> Show Full Resume & AI Analysis</>}
          </button>
        )}
      </div>

      {/* ══ Expandable Full Analysis Panel ══ */}
      <AnimatePresence>
        {hasAnalysis && expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-gray-100"
          >
            <div className="p-5 space-y-5 bg-gray-50/50">

              {/* ATS Score */}
              {resumeAnalysis?.atsScore > 0 && (
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                  <h4 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                    <BarChart3 size={13} className="text-indigo-500" /> ATS Score
                    <span className="ml-auto rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-600">Compatibility</span>
                  </h4>
                  <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                    {/* Circular ATS gauge */}
                    {(() => {
                      const r2 = 54; const sw2 = 9;
                      const circ2 = 2 * Math.PI * r2;
                      const offset2 = circ2 - (resumeAnalysis.atsScore / 100) * circ2;
                      const sc2 = scoreStyle(resumeAnalysis.atsScore);
                      return (
                        <div className="relative flex items-center justify-center shrink-0" style={{ width: 130, height: 130 }}>
                          <svg width="130" height="130" className="-rotate-90">
                            <circle cx="65" cy="65" r={r2} fill="none" stroke="#f1f5f9" strokeWidth={sw2} />
                            <motion.circle cx="65" cy="65" r={r2} fill="none" stroke={sc2.text} strokeWidth={sw2}
                              strokeLinecap="round" strokeDasharray={circ2}
                              initial={{ strokeDashoffset: circ2 }} animate={{ strokeDashoffset: offset2 }}
                              transition={{ duration: 1.5, ease: "easeOut" }}
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center">
                            <span className="text-3xl font-extrabold" style={{ color: sc2.text }}>{resumeAnalysis.atsScore}</span>
                            <span className="text-[10px] text-gray-400">out of 100</span>
                            <span className="mt-1 rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: sc2.bg, color: sc2.text }}>{sc2.label}</span>
                          </div>
                        </div>
                      );
                    })()}
                    {/* ATS Breakdown */}
                    <div className="flex-1 space-y-3">
                      {[
                        { label: "Formatting", value: resumeAnalysis.atsBreakdown?.formatting || 0, color: "#6366f1" },
                        { label: "Keyword Optimization", value: resumeAnalysis.atsBreakdown?.keywordOptimization || 0, color: "#8b5cf6" },
                        { label: "Skills", value: resumeAnalysis.atsBreakdown?.skills || 0, color: "#06b6d4" },
                        { label: "Experience", value: resumeAnalysis.atsBreakdown?.experience || 0, color: "#10b981" },
                        { label: "Education", value: resumeAnalysis.atsBreakdown?.education || 0, color: "#f59e0b" },
                        { label: "Projects", value: resumeAnalysis.atsBreakdown?.projects || 0, color: "#ef4444" },
                      ].map((item, i) => (
                        <MiniBar key={item.label} label={item.label} value={item.value} color={item.color} />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* AI Match Analysis — Full Detail */}
              <div className="rounded-xl border border-indigo-200 bg-white p-5 shadow-sm">
                <h4 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                  <Sparkles size={13} className="text-indigo-500" /> AI Match Analysis
                  <span
                    className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-bold"
                    style={{ background: rec.bg, color: rec.color }}
                  >{rec.icon} {rec.label}</span>
                </h4>
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  <ScoreRing score={analysis.matchScore} size={100} />
                  <div className="flex-1 space-y-3">
                    {analysis.recommendationReason && (
                      <p className="text-xs italic text-gray-500">{analysis.recommendationReason}</p>
                    )}
                    <MiniBar label="Skills Match" value={analysis.skillMatch} color="#6366f1" />
                    <MiniBar label="Experience Match" value={analysis.experienceMatch} color="#10b981" />
                    <MiniBar label="Education Match" value={analysis.educationMatch} color="#f59e0b" />
                  </div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {analysis.matchedSkills?.length > 0 && (
                    <div className="rounded-xl bg-green-50 p-3 border border-green-200">
                      <p className="mb-2 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-green-700">
                        <CheckCheck size={12} /> Matched ({analysis.matchedSkills.length})
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {analysis.matchedSkills.map((s, i) => (
                          <span key={i} className="rounded-md bg-green-100 px-2 py-0.5 text-[11px] font-semibold text-green-700">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {analysis.missingSkills?.length > 0 && (
                    <div className="rounded-xl bg-red-50 p-3 border border-red-200">
                      <p className="mb-2 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-red-700">
                        <AlertTriangle size={12} /> Missing ({analysis.missingSkills.length})
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {analysis.missingSkills.map((s, i) => (
                          <span key={i} className="rounded-md bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-600">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Professional Summary */}
              {resumeAnalysis?.summary && (
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                  <h4 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                    <User size={13} className="text-sky-500" /> Professional Summary
                  </h4>
                  <p className="text-sm leading-relaxed text-gray-700">{resumeAnalysis.summary}</p>
                  {resumeAnalysis.careerLevel && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-gray-400">Career Level:</span>
                      <span className="rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-semibold text-indigo-700">{resumeAnalysis.careerLevel}</span>
                      {resumeAnalysis.experience?.years && (
                        <span className="text-xs text-gray-400">{resumeAnalysis.experience.years} yrs · {resumeAnalysis.experience.rating}</span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Skills from resume */}
              {resumeAnalysis?.skills && (() => {
                const groups = [
                  { title: "Languages", key: "programmingLanguages", cls: "bg-indigo-100 text-indigo-700" },
                  { title: "Frameworks", key: "frameworks", cls: "bg-violet-100 text-violet-700" },
                  { title: "Databases", key: "databases", cls: "bg-emerald-100 text-emerald-700" },
                  { title: "Tools", key: "tools", cls: "bg-amber-100 text-amber-700" },
                  { title: "Cloud", key: "cloud", cls: "bg-rose-100 text-rose-700" },
                  { title: "Soft Skills", key: "softSkills", cls: "bg-gray-100 text-gray-600" },
                ].filter((g) => resumeAnalysis.skills[g.key]?.length > 0);
                if (!groups.length) return null;
                return (
                  <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h4 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                      <Star size={13} className="text-amber-500" /> Skills from Resume
                    </h4>
                    <div className="space-y-3">
                      {groups.map((g) => (
                        <div key={g.key}>
                          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400">{g.title}</p>
                          <div className="flex flex-wrap gap-1.5">
                            {resumeAnalysis.skills[g.key].map((s, i) => (
                              <span key={i} className={`rounded-md px-2.5 py-1 text-xs font-medium ${g.cls}`}>{s}</span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Profile Skills */}
              {skills.length > 0 && (
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                  <h4 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                    <Star size={13} className="text-amber-500" /> Profile Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill, i) => {
                      const isMatched = analysis.matchedSkills?.some(
                        (ms) => ms.toLowerCase() === skill.toLowerCase() || skill.toLowerCase().includes(ms.toLowerCase())
                      );
                      return (
                        <span
                          key={i}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium border ${
                            isMatched ? "bg-green-50 border-green-200 text-green-700" : "bg-indigo-50 border-indigo-200 text-indigo-700"
                          }`}
                        >
                          {isMatched && "✓ "}{skill}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Strengths & Weaknesses */}
              {(resumeAnalysis?.strengths?.length > 0 || resumeAnalysis?.weaknesses?.length > 0) && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {resumeAnalysis.strengths?.length > 0 && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                      <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-700">💪 Strengths</h4>
                      <ul className="space-y-1.5">
                        {resumeAnalysis.strengths.map((s, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-emerald-800">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />{s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {resumeAnalysis.weaknesses?.length > 0 && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                      <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-red-700">⚠️ Areas to Improve</h4>
                      <ul className="space-y-1.5">
                        {resumeAnalysis.weaknesses.map((w, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-red-800">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />{w}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Education */}
              {resumeAnalysis?.education?.length > 0 && (
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                  <h4 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                    <GraduationCap size={13} className="text-blue-500" /> Education
                  </h4>
                  <ul className="space-y-1.5">
                    {resumeAnalysis.education.map((e, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />{e}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Certifications */}
              {resumeAnalysis?.certifications?.length > 0 && (
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                  <h4 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                    <BadgeCheck size={13} className="text-amber-500" /> Certifications
                  </h4>
                  <ul className="space-y-1.5">
                    {resumeAnalysis.certifications.map((c, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <BadgeCheck size={14} className="mt-0.5 shrink-0 text-amber-400" />{c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Projects */}
              {resumeAnalysis?.projects?.length > 0 && (
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                  <h4 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                    <FolderOpen size={13} className="text-cyan-500" /> Projects
                  </h4>
                  <ul className="space-y-1.5">
                    {resumeAnalysis.projects.map((p, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <Zap size={13} className="mt-0.5 shrink-0 text-cyan-400" />{p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Bio */}
              {profile?.bio && (
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                  <h4 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                    <BookOpen size={13} className="text-slate-500" /> Candidate Bio
                  </h4>
                  <p className="text-sm leading-relaxed text-gray-700">{profile.bio}</p>
                </div>
              )}

              {/* Improvement suggestions */}
              {resumeAnalysis?.recommendations?.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <h4 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
                    <TrendingUp size={13} /> Resume Improvement Suggestions
                  </h4>
                  <ol className="space-y-1.5 list-decimal list-inside">
                    {resumeAnalysis.recommendations.map((r, i) => (
                      <li key={i} className="text-xs text-amber-800">{r}</li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Hiring Decision */}
              <div className="rounded-xl border-2 border-indigo-200 bg-gradient-to-r from-indigo-50 to-violet-50 p-4">
                <h4 className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
                  <CheckCircle2 size={13} /> Hiring Decision
                </h4>
                <p className="text-[11px] text-gray-500 mb-3">
                  Update status · AI recommends:{" "}
                  <span className="font-bold" style={{ color: rec.color }}>{analysis.recommendation?.toUpperCase()}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    disabled={updatingStatus || status === "accepted"}
                    onClick={() => updateStatus("accepted")}
                    className="flex items-center gap-1.5 rounded-lg bg-green-600 px-4 py-2 text-xs font-bold text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <CheckCircle2 size={13} />
                    {status === "accepted" ? "✓ Accepted" : "Accept"}
                  </button>
                  <button
                    disabled={updatingStatus || status === "pending"}
                    onClick={() => updateStatus("pending")}
                    className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-white hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Clock size={13} />
                    {status === "pending" ? "● Pending" : "Set Pending"}
                  </button>
                  <button
                    disabled={updatingStatus || status === "rejected"}
                    onClick={() => updateStatus("rejected")}
                    className="flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <XCircle size={13} />
                    {status === "rejected" ? "✗ Rejected" : "Reject"}
                  </button>
                  {updatingStatus && <Loader2 className="h-4 w-4 animate-spin text-indigo-400 self-center" />}
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* ═══════════════════════════════════════════════════════════════════ */
const Applicants = () => {
  const params = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { applicants } = useSelector((store) => store.application);

  const [analyzingAll, setAnalyzingAll] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("date");

  useEffect(() => {
    const fetchAllApplicants = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `${APPLICATION_API_ENDPOINT}/${params.id}/applicants`,
          { withCredentials: true }
        );
        if (res.data?.success) {
          dispatch(setAllApplicants(res.data.job));
        }
      } catch (error) {
        const message = error?.response?.data?.message || "Failed to load applicants";
        toast.error(message);
        if (error?.response?.status === 403) navigate("/admin/jobs");
      } finally {
        setLoading(false);
      }
    };
    fetchAllApplicants();
  }, [dispatch, navigate, params.id, refreshKey]);

  const analyzeAll = async () => {
    setAnalyzingAll(true);
    try {
      const res = await axios.get(
        `${APPLICATION_API_ENDPOINT}/analyze-all/${params.id}`,
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        setRefreshKey((k) => k + 1);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Batch analysis failed");
    } finally {
      setAnalyzingAll(false);
    }
  };

  const applications = applicants?.applications || [];
  const jobTitle = applicants?.title || "Job";
  const companyName = applicants?.company?.name || "";

  /* Sort */
  const sorted = [...applications].sort((a, b) => {
    if (sortBy === "score") return (b.aiAnalysis?.matchScore || 0) - (a.aiAnalysis?.matchScore || 0);
    if (sortBy === "name") return (a.applicant?.fullname || "").localeCompare(b.applicant?.fullname || "");
    return new Date(b.createdAt) - new Date(a.createdAt); // date (newest first)
  });

  /* Stats */
  const analyzed = applications.filter((a) => a.aiAnalysis?.matchScore > 0);
  const avgScore = analyzed.length
    ? Math.round(analyzed.reduce((s, a) => s + a.aiAnalysis.matchScore, 0) / analyzed.length)
    : 0;
  const selected = applications.filter((a) => a.status === "accepted").length;
  const rejected = applications.filter((a) => a.status === "rejected").length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-50">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
          <p className="text-sm font-medium text-gray-400 animate-pulse">Loading applicants…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-50">
      <Navbar />

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <button
              onClick={() => navigate(-1)}
              className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-gray-200 shadow-sm hover:bg-gray-50 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 text-gray-500" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
                <Users className="h-6 w-6 text-indigo-500" />
                Applicants
                <span className="ml-1 rounded-full bg-indigo-100 px-3 py-0.5 text-sm font-bold text-indigo-700">
                  {applications.length}
                </span>
              </h1>
              <p className="mt-0.5 text-sm text-gray-500 flex items-center gap-1">
                <Briefcase size={13} /> {jobTitle}
                {companyName && <> · {companyName}</>}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Sort */}
            <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-1 text-xs font-medium shadow-sm">
              {[["date", "By Date"], ["score", "By Score"], ["name", "By Name"]].map(([val, lbl]) => (
                <button
                  key={val}
                  onClick={() => setSortBy(val)}
                  className={`rounded-md px-2.5 py-1.5 transition-colors ${sortBy === val ? "bg-indigo-600 text-white" : "text-gray-500 hover:bg-gray-50"}`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {applications.length > 0 && (
              <button
                onClick={analyzeAll}
                disabled={analyzingAll}
                className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors shadow-sm"
              >
                {analyzingAll ? <><Loader2 size={14} className="animate-spin" /> Analyzing All…</> : <><Sparkles size={14} /> AI Analyze All</>}
              </button>
            )}

            <button
              onClick={() => setRefreshKey((k) => k + 1)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white shadow-sm hover:bg-gray-50 transition-colors"
              title="Refresh"
            >
              <RefreshCw className="h-4 w-4 text-gray-500" />
            </button>
          </div>
        </motion.div>

        {/* ── Stats ── */}
        {applications.length > 0 && (
          <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: <Users size={16} />, label: "Total", value: applications.length, color: "#6366f1", bg: "#eef2ff" },
              { icon: <Target size={16} />, label: "Avg Score", value: analyzed.length ? `${avgScore}%` : "—", color: "#8b5cf6", bg: "#f5f3ff" },
              { icon: <CheckCircle2 size={16} />, label: "Accepted", value: selected, color: "#15803d", bg: "#dcfce7" },
              { icon: <XCircle size={16} />, label: "Rejected", value: rejected, color: "#dc2626", bg: "#fee2e2" },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="rounded-xl border p-4 shadow-sm flex items-center gap-3"
                style={{ background: s.bg, borderColor: s.color + "33" }}
              >
                <div className="h-8 w-8 flex items-center justify-center rounded-lg" style={{ background: s.color + "22" }}>
                  <span style={{ color: s.color }}>{s.icon}</span>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-400">{s.label}</p>
                  <p className="text-xl font-extrabold" style={{ color: s.color }}>{s.value}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* ── Applicant Cards ── */}
        {sorted.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl border-2 border-dashed border-gray-200 bg-white p-16 text-center"
          >
            <Users className="mx-auto h-12 w-12 text-gray-300 mb-3" />
            <h3 className="text-base font-bold text-gray-600">No Applicants Yet</h3>
            <p className="text-sm text-gray-400 mt-1">No one has applied for this job yet.</p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {sorted.map((item, idx) => (
              <ApplicantCard
                key={item._id}
                item={item}
                jobId={params.id}
                index={idx}
              />
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Applicants;
