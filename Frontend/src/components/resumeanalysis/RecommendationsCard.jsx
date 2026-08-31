/* ============================================================
   RecommendationsCard Component
   ============================================================
   Purpose:
     Displays an ordered list of AI-generated improvement
     suggestions for the candidate's resume (e.g., add more
     keywords, quantify achievements, etc.).
   
   Props:
     - recommendations : array of strings (each is one suggestion)
   
   Visual:
     - Amber-themed card with a lightbulb icon header
     - Numbered list with circular step badges
   ============================================================ */

import { Lightbulb } from "lucide-react";

const RecommendationsCard = ({ recommendations = [] }) => {
  if (!recommendations || recommendations.length === 0) return null;

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <Lightbulb className="h-5 w-5 text-amber-600" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-amber-700">
          Improvement Suggestions
        </h3>
      </div>
      <ol className="space-y-3">
        {recommendations.map((rec, i) => (
          <li key={i} className="flex items-start gap-3 text-sm text-amber-900">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-200 text-[10px] font-bold text-amber-800">
              {i + 1}
            </span>
            <span>{rec}</span>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default RecommendationsCard;
