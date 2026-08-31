/* ============================================================
   RecommendedJobsCard Component
   ============================================================
   Purpose:
     Shows a list of recommended job matches based on the
     candidate's resume, ranked by match percentage.
     Each job card includes title, company, location, salary,
     job type, missing skills, match reasons, and an "Apply Now"
     button that navigates to the job description page.
   
   Props:
     - jobs : array of job objects with shape:
         { jobId, title, company, location, salary, jobType,
           matchPercentage, missingSkills[], reasons[] }
   
   Sub-components:
     MatchBadge - colored pill showing the match percentage
                  (green >=80, blue >=70, amber >=60, red <60)
   ============================================================ */

import { motion } from "framer-motion";
import { Briefcase, MapPin, DollarSign, ExternalLink } from "lucide-react";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";

/* MatchBadge: small colored pill that visually indicates
   how well the resume matches a given job. */
const MatchBadge = ({ percentage }) => {
  const getColor = () => {
    if (percentage >= 80) return "bg-green-100 text-green-700 border-green-300";
    if (percentage >= 70) return "bg-blue-100 text-blue-700 border-blue-300";
    if (percentage >= 60) return "bg-amber-100 text-amber-700 border-amber-300";
    return "bg-red-100 text-red-700 border-red-300";
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${getColor()}`}
    >
      {percentage}% Match
    </span>
  );
};

const RecommendedJobsCard = ({ jobs = [] }) => {
  const navigate = useNavigate();

  if (!jobs || jobs.length === 0) return null;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <Briefcase className="h-5 w-5 text-indigo-600" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500">
          Recommended Jobs
        </h3>
      </div>
      <div className="space-y-3">
        {/* Show up to 5 job recommendations */}
        {jobs.slice(0, 5).map((job, i) => (
          <motion.div
            key={job.jobId || i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex flex-col gap-3 rounded-lg border border-gray-100 p-4 transition hover:border-indigo-200 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
          >
            {/* Left side: job details */}
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-gray-900">{job.title}</h4>
                <MatchBadge percentage={job.matchPercentage} />
              </div>
              <p className="text-sm text-gray-600">{job.company}</p>
              <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                {job.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {job.location}
                  </span>
                )}
                {job.salary && (
                  <span className="flex items-center gap-1">
                    <DollarSign className="h-3 w-3" />
                    {job.salary}
                  </span>
                )}
                {job.jobType && (
                  <span className="rounded bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
                    {job.jobType}
                  </span>
                )}
              </div>
              {/* Skills the candidate is missing for this role (red badges) */}
              {job.missingSkills?.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  <span className="text-[10px] font-medium text-gray-400">
                    Missing:
                  </span>
                  {job.missingSkills.slice(0, 4).map((s, j) => (
                    <span
                      key={j}
                      className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] text-red-600"
                    >
                      {s}
                    </span>
                  ))}
                  {job.missingSkills.length > 4 && (
                    <span className="text-[10px] text-gray-400">
                      +{job.missingSkills.length - 4} more
                    </span>
                  )}
                </div>
              )}
              {/* Reasons why this job is a good match (green badges) */}
              {job.reasons?.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {job.reasons.slice(0, 2).map((r, j) => (
                    <span
                      key={j}
                      className="rounded bg-green-50 px-1.5 py-0.5 text-[10px] text-green-600"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {/* Right side: CTA button */}
            <Button
              size="sm"
              className="shrink-0 bg-indigo-600 hover:bg-indigo-700"
              onClick={() => navigate(`/description/${job.jobId}`)}
            >
              <ExternalLink className="mr-1 h-3 w-3" />
              Apply Now
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default RecommendedJobsCard;
