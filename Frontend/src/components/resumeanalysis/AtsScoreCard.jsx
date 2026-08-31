/* ============================================================
   AtsScoreCard Component
   ============================================================
   Purpose:
     Displays the overall ATS (Applicant Tracking System) score
     as a circular gauge with animated progress, plus a breakdown
     of sub-scores (Formatting, Keywords, Skills, Experience, etc.)
   
   Props:
     - atsScore     : number 0-100 (overall compatibility)
     - atsBreakdown : object with keys:
         formatting, keywordOptimization, skills, experience,
         education, projects  (each 0-100)
   
   Sub-components:
     CircularScore - animated SVG ring that fills proportionally
     ProgressBar   - horizontal animated bar for each breakdown item
   ============================================================ */

import { motion } from "framer-motion";

/* CircularScore: animated donut-chart SVG.
   - radius=54, strokeWidth=10 -> circumference ~339.29
   - strokeDashoffset animates from full (0%) to the correct position
   - color and label change based on score thresholds:
       >=80 green "Excellent", >=60 yellow "Good",
       >=40 orange "Average", <40 red "Needs Work" */
const CircularScore = ({ score = 0 }) => {
  const radius = 54;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getColor = () => {
    if (score >= 80) return "#22c55e";
    if (score >= 60) return "#eab308";
    if (score >= 40) return "#f97316";
    return "#ef4444";
  };

  const getLabel = () => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Average";
    return "Needs Work";
  };

  const color = getColor();

  return (
    <div className="relative flex items-center justify-center">
      <svg width="180" height="180" className="-rotate-90">
        {/* Background ring (light gray) */}
        <circle
          cx="90"
          cy="90"
          r={radius}
          fill="none"
          stroke="#f1f5f9"
          strokeWidth={strokeWidth}
        />
        {/* Animated foreground ring */}
        <motion.circle
          cx="90"
          cy="90"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
      </svg>
      {/* Centered score number + label */}
      <div className="absolute flex flex-col items-center">
        <span className="text-5xl font-extrabold tracking-tight" style={{ color }}>
          {score}
        </span>
        <span className="-mt-1 text-sm font-medium text-gray-400">out of 100</span>
        <span
          className="mt-2 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
          style={{
            backgroundColor: `${color}18`,
            color,
          }}
        >
          {getLabel()}
        </span>
      </div>
    </div>
  );
};

/* ProgressBar: single horizontal bar used in the breakdown section.
   - label : name of the category
   - value : percentage 0-100
   - color : hex color for the bar fill */
const ProgressBar = ({ label, value, color = "#6366f1" }) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between text-sm">
      <span className="font-medium text-gray-600">{label}</span>
      <span className="text-sm font-bold" style={{ color }}>
        {value}%
      </span>
    </div>
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
      />
    </div>
  </div>
);

/* AtsScoreCard: combines the circular score on the left and
   a stacked list of ProgressBar breakdown items on the right. */
const AtsScoreCard = ({ atsScore = 0, atsBreakdown = {} }) => {
  const items = [
    { label: "Formatting", value: atsBreakdown.formatting || 0, color: "#6366f1" },
    { label: "Keyword Optimization", value: atsBreakdown.keywordOptimization || 0, color: "#8b5cf6" },
    { label: "Skills", value: atsBreakdown.skills || 0, color: "#06b6d4" },
    { label: "Experience", value: atsBreakdown.experience || 0, color: "#10b981" },
    { label: "Education", value: atsBreakdown.education || 0, color: "#f59e0b" },
    { label: "Projects", value: atsBreakdown.projects || 0, color: "#ef4444" },
  ];

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500">
          ATS Score
        </h3>
        <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-600">
          Compatibility
        </span>
      </div>
      <div className="flex flex-col items-center gap-8 md:flex-row md:items-start">
        {/* Circular gauge */}
        <div className="relative flex items-center justify-center">
          <CircularScore score={atsScore} />
        </div>
        {/* Breakdown bars */}
        <div className="flex-1 space-y-4 self-stretch md:pt-3">
          {items.map((item) => (
            <ProgressBar key={item.label} {...item} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default AtsScoreCard;
