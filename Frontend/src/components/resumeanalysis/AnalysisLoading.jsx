/* ============================================================
   AnalysisLoading Component
   ============================================================
   Purpose:
     Animated loading screen shown while the AI is analyzing
     the uploaded resume. Displays a spinning "AI" logo and a
     checklist of analysis steps that progressively mark as done.
   
   Sub-components:
     LoadingStep - one row in the checklist with a spinner or
                   checkmark and a label
   ============================================================ */

import { motion } from "framer-motion";

/* LoadingStep: a single step in the progress list.
   When done=true shows a green checkmark,
   otherwise shows a spinning circle. */
const LoadingStep = ({ label, done }) => (
  <motion.div
    className="flex items-center gap-3"
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
  >
    <div
      className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
        done
          ? "bg-green-500 text-white"
          : "border-2 border-indigo-400 border-t-transparent animate-spin"
      }`}
    >
      {done && <span className="text-white">&#10003;</span>}
    </div>
    <span className={`text-sm ${done ? "text-green-600" : "text-gray-600"}`}>
      {label}
    </span>
  </motion.div>
);

const AnalysisLoading = () => {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      {/* Spinning "AI" logo */}
      <motion.div
        className="relative mb-8 flex h-24 w-24 items-center justify-center"
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
      >
        <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-600" />
        <div className="text-3xl font-bold text-indigo-600">AI</div>
      </motion.div>

      <h3 className="mb-6 text-lg font-semibold text-gray-800">
        Analyzing Your Resume
      </h3>

      {/* Step checklist - first two steps shown as completed,
          remaining steps show as in-progress */}
      <div className="space-y-4">
        <LoadingStep label="Extracting text from resume" done />
        <LoadingStep label="Sending to AI for analysis" done />
        <LoadingStep label="Calculating ATS score" />
        <LoadingStep label="Finding matching jobs" />
        <LoadingStep label="Generating recommendations" />
      </div>

      <p className="mt-8 text-xs text-gray-400">
        This may take 15-30 seconds...
      </p>
    </div>
  );
};

export default AnalysisLoading;
