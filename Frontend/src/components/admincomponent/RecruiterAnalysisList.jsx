import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import axios from "axios";
import Navbar from "../components_lite/Navbar";
import { JOB_API_ENDPOINT } from "@/utils/data";
import { Button } from "../ui/button";
import {
  Briefcase, Users, Sparkles, Loader2, RefreshCw, Building2, MapPin, ArrowRight
} from "lucide-react";

const RecruiterAnalysisList = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${JOB_API_ENDPOINT}/getadminjobs`, { withCredentials: true });
      if (res.data?.success) {
        const allJobs = res.data.jobs || [];
        const withApplicants = allJobs.filter((j) => j.applications?.length > 0);
        setJobs(withApplicants);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-50">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
          <p className="text-sm font-medium text-gray-400 animate-pulse">Loading your jobs…</p>
        </div>
      </div>
    );
  }

  const totalApplicants = jobs.reduce((t, j) => t + (j.applications?.length || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-50">
      <Navbar />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">

        {/* ── Header ── */}
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 shadow-sm">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              AI Candidate Analysis
            </h1>
            <p className="mt-1.5 text-sm text-gray-500">
              AI-powered candidate scoring, skill matching, and hiring recommendations
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchJobs}
              className="border-gray-200 shadow-sm bg-white"
            >
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Refresh
            </Button>
          </div>
        </div>

        {/* ── Overview Stats ── */}
        <div className="mb-6 grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm text-center">
            <p className="text-3xl font-extrabold text-indigo-600">{jobs.length}</p>
            <p className="text-xs font-semibold text-gray-500 mt-1">Active Jobs</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm text-center">
            <p className="text-3xl font-extrabold text-violet-600">{totalApplicants}</p>
            <p className="text-xs font-semibold text-gray-500 mt-1">Total Applicants</p>
          </div>
        </div>

        {/* ── Empty state ── */}
        {jobs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border-2 border-dashed border-gray-200 bg-white p-16 text-center shadow-sm"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50">
              <Users className="h-8 w-8 text-gray-300" />
            </div>
            <h3 className="text-lg font-bold text-gray-700">No Applicants Yet</h3>
            <p className="mt-1 text-sm text-gray-400 max-w-xs mx-auto">
              None of your job postings have received applications yet.
            </p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job, idx) => {
              const applicantCount = job.applications?.length || 0;

              return (
                <motion.div
                  key={job._id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => navigate(`/admin/jobs/${job._id}/applicants`)}
                  className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden cursor-pointer hover:shadow-md hover:border-indigo-300 transition-all duration-200 group"
                >
                  <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100 transition-colors">
                        <Briefcase className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{job.title}</h3>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                          {job.company?.name && (
                            <span className="flex items-center gap-1">
                              <Building2 size={11} /> {job.company.name}
                            </span>
                          )}
                          {job.location && (
                            <span className="flex items-center gap-1">
                              <MapPin size={11} /> {job.location}
                            </span>
                          )}
                          {job.jobType && (
                            <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-medium text-indigo-600">
                              {job.jobType}
                            </span>
                          )}
                        </div>

                        {/* Requirements preview */}
                        {job.requirements?.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {job.requirements.slice(0, 4).map((r, i) => (
                              <span key={i} className="rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
                                {r}
                              </span>
                            ))}
                            {job.requirements.length > 4 && (
                              <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-500">
                                +{job.requirements.length - 4} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                      <div className="flex items-center gap-1.5 rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 group-hover:bg-indigo-100 transition-colors">
                        <Users className="h-3.5 w-3.5" />
                        {applicantCount} {applicantCount === 1 ? "Applicant" : "Applicants"}
                      </div>
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white group-hover:bg-indigo-50 group-hover:border-indigo-300 transition-all">
                        <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-indigo-600 transition-colors" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecruiterAnalysisList;
