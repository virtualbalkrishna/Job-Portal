import React, { useState, useEffect } from "react";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { JOBFINDER_API_ENDPOINT } from "@/utils/data";
import { setUser } from "@/redux/authSlice";
import { toast } from "sonner";
import Navbar from "../components_lite/Navbar";
import Footer from "../components_lite/Footer";
import TokenAlertModal from "../components_lite/TokenAlertModal";
import { 
  ArrowLeft, 
  Sparkles, 
  Search, 
  Briefcase, 
  MapPin, 
  Coins, 
  Bookmark, 
  ExternalLink, 
  Building2, 
  SlidersHorizontal, 
  CheckCircle2, 
  AlertCircle,
  Save,
  Globe,
  Award
} from "lucide-react";

const AIJobFinder = () => {
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [inputs, setInputs] = useState({ 
    title: "", 
    skills: "", 
    location: "", 
    experienceLevel: "", 
    jobTypePreference: "" 
  });
  const [profiles, setProfiles] = useState({ linkedin: "", github: "", portfolio: "" });
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [showTokenModal, setShowTokenModal] = useState(false);

  const userRole = user?.role?.toLowerCase();

  // Load external profiles on mount
  useEffect(() => {
    const loadProfiles = async () => {
      try {
        const res = await axios.get(`${JOBFINDER_API_ENDPOINT}/profiles`, { withCredentials: true });
        if (res.data.success && res.data.profiles) {
          setProfiles({
            linkedin: res.data.profiles.linkedin || "",
            github: res.data.profiles.github || "",
            portfolio: res.data.profiles.portfolio || ""
          });
        }
      } catch (e) {
        // ignore profile load error
      }
    };
    if (user) loadProfiles();
  }, [user]);

  if (userRole && userRole !== "student") {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-between">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-md mx-auto">
            <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Student Access Only</h2>
            <p className="text-gray-600 mb-6">The AI Job Finder feature is designed specifically for job seekers and students.</p>
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#022bf8] text-white font-medium rounded-xl hover:bg-blue-700 transition"
            >
              <ArrowLeft className="w-4 h-4" /> Go Back
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const change = (e) => setInputs({ ...inputs, [e.target.name]: e.target.value });
  const changeProfile = (e) => setProfiles({ ...profiles, [e.target.name]: e.target.value });

  const saveProfiles = async () => {
    try {
      const res = await axios.post(`${JOBFINDER_API_ENDPOINT}/save-profile`, profiles, { withCredentials: true });
      if (res.data.success) toast.success(res.data.message || "External profiles saved!");
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to save profiles");
    }
  };

  const executeSearch = async () => {
    if (!inputs.title || !inputs.title.trim()) {
      return toast.error("Job title is required to search");
    }

    // Check token requirement (5 tokens per search)
    if (user && (user.tokens === undefined || user.tokens < 5)) {
      setShowTokenModal(true);
      return;
    }

    try {
      setLoading(true);
      setSearched(true);
      const res = await axios.post(`${JOBFINDER_API_ENDPOINT}/search`, { ...inputs, ...profiles }, { withCredentials: true });
      if (res.data.success) {
        setResults(res.data.results || []);
        if (res.data.tokensRemaining !== undefined) {
          dispatch(setUser({ ...user, tokens: res.data.tokensRemaining }));
        }
        toast.success(res.data.message || "AI Job Search completed!");
      }
    } catch (err) {
      if (err.response?.data?.requiresTokens) {
        setShowTokenModal(true);
      } else {
        toast.error(err.response?.data?.message || "Job search failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    executeSearch();
  };

  // Helper for score pill color
  const getScoreBadge = (score) => {
    const pct = Math.round(score * 100);
    if (pct >= 85) return { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", label: `${pct}% Match` };
    if (pct >= 70) return { bg: "bg-blue-50 text-blue-700 border-blue-200", label: `${pct}% Match` };
    return { bg: "bg-amber-50 text-amber-700 border-amber-200", label: `${pct}% Match` };
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* Top Header Row with Back Button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 pb-4 border-b border-gray-200/80">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="group inline-flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:border-blue-500 hover:text-[#022bf8] shadow-sm transition-all"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Back</span>
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 flex items-center gap-2">
                <span>AI Job Finder</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-2.5 py-1 rounded-full shadow-sm">
                  <Sparkles className="w-3 h-3" /> AI Powered
                </span>
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">Find matched career opportunities from local listings and global networks.</p>
            </div>
          </div>

          {/* Tokens Pill */}
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-2xl border border-gray-200 shadow-sm self-start sm:self-auto">
            <div className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-amber-500 animate-pulse" />
              <div className="text-xs">
                <span className="text-gray-500 block leading-tight">Token Balance</span>
                <span className="font-bold text-gray-900 text-sm">{user?.tokens ?? 0} Tokens</span>
              </div>
            </div>
            <Link
              to="/buy-token"
              className="text-xs font-bold text-[#022bf8] hover:text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg hover:bg-blue-100 transition"
            >
              Buy More
            </Link>
          </div>
        </div>

        {/* Search Form Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 mb-8">
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-[#022bf8]" />
              <span>Job Preferences & Filters</span>
            </h2>
            <span className="text-xs font-medium text-gray-400">Search costs 5 tokens</span>
          </div>

          <form onSubmit={submit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Job Title */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Job Title <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    name="title"
                    value={inputs.title}
                    onChange={change}
                    placeholder="e.g. Frontend Developer, Data Analyst..."
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#022bf8]/30 focus:border-[#022bf8] transition"
                    required
                  />
                </div>
              </div>

              {/* Skills */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Skills (comma separated)
                </label>
                <div className="relative">
                  <Sparkles className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    name="skills"
                    value={inputs.skills}
                    onChange={change}
                    placeholder="e.g. React, Node.js, Python, Tailwind"
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#022bf8]/30 focus:border-[#022bf8] transition"
                  />
                </div>
              </div>

              {/* Preferred Location */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Preferred Location
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    name="location"
                    value={inputs.location}
                    onChange={change}
                    placeholder="e.g. Kathmandu, Remote, San Francisco"
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#022bf8]/30 focus:border-[#022bf8] transition"
                  />
                </div>
              </div>

              {/* Experience Level */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Experience Level
                </label>
                <div className="relative">
                  <Award className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <select
                    name="experienceLevel"
                    value={inputs.experienceLevel}
                    onChange={change}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#022bf8]/30 focus:border-[#022bf8] transition appearance-none"
                  >
                    <option value="">Any Experience Level</option>
                    <option value="entry">Entry Level / Junior</option>
                    <option value="mid">Mid Level</option>
                    <option value="senior">Senior Level</option>
                  </select>
                </div>
              </div>

              {/* Job Type Preference */}
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Job Type Preference
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <select
                    name="jobTypePreference"
                    value={inputs.jobTypePreference}
                    onChange={change}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#022bf8]/30 focus:border-[#022bf8] transition appearance-none"
                  >
                    <option value="">Any Job Type (Remote, On-site, Hybrid)</option>
                    <option value="remote">Remote Only</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">On-site</option>
                  </select>
                </div>
              </div>
            </div>

            {/* External Profiles Accordion Section */}
            <div className="bg-slate-50/80 p-4 sm:p-5 rounded-xl border border-gray-200/80">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-blue-600" />
                  <span>External Profiles (Optional)</span>
                </h3>
                <button
                  type="button"
                  onClick={saveProfiles}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#022bf8] hover:text-blue-700 bg-white px-3 py-1.5 rounded-lg border border-gray-200 hover:border-blue-300 shadow-sm transition"
                >
                  <Save className="w-3.5 h-3.5" /> Save Profiles
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  placeholder="LinkedIn profile URL"
                  name="linkedin"
                  value={profiles.linkedin}
                  onChange={changeProfile}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
                <input
                  placeholder="GitHub profile URL"
                  name="github"
                  value={profiles.github}
                  onChange={changeProfile}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
                <input
                  placeholder="Portfolio URL"
                  name="portfolio"
                  value={profiles.portfolio}
                  onChange={changeProfile}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#022bf8] to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm px-7 py-3 rounded-xl shadow-md shadow-blue-500/20 transition-all transform active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>AI Matching in progress...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Search Matching Jobs (5 Tokens)</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Search Results Area */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
              <span>Matching Results</span>
              <span className="text-sm font-semibold bg-gray-200 text-gray-700 px-2.5 py-0.5 rounded-full">
                {results.length}
              </span>
            </h2>
            {searched && (
              <span className="text-xs text-gray-500 font-medium">Sorted by AI Match Score</span>
            )}
          </div>

          {loading && (
            <div className="bg-white p-8 rounded-2xl border border-gray-100 text-center space-y-3">
              <div className="inline-flex p-3 rounded-full bg-blue-50 text-[#022bf8] animate-bounce">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-gray-900">Evaluating Job Markets & Matching Algorithms...</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">Connecting to local database and remote APIs to rank optimal job fits for you.</p>
            </div>
          )}

          {!loading && searched && results.length === 0 && (
            <div className="bg-white p-10 rounded-2xl border border-gray-100 text-center">
              <AlertCircle className="w-10 h-10 text-gray-400 mx-auto mb-3" />
              <h3 className="font-bold text-gray-900 text-lg mb-1">No Jobs Found</h3>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                No matching opportunities were found for your query. Try broadening your job title or selecting "Any" location preference.
              </p>
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="space-y-4">
              {results.map((r, idx) => {
                const badge = getScoreBadge(r.aiMatchScore);
                const isInternal = r.url && r.url.startsWith("/");

                return (
                  <div
                    key={idx}
                    className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-200 transition duration-200"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${badge.bg}`}>
                            {badge.label}
                          </span>
                          <span className="text-xs font-semibold bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded-full">
                            {r.source}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 hover:text-[#022bf8] transition">
                          {r.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-500 mt-1">
                          <span className="flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-gray-400" /> {r.company}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-gray-400" /> {r.location}
                          </span>
                          {r.jobType && (
                            <span className="flex items-center gap-1">
                              <Globe className="w-3.5 h-3.5 text-gray-400" /> {r.jobType}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Match Reason Callout */}
                    {r.whyMatches && (
                      <div className="mt-4 p-3 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-blue-900 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                        <span>{r.whyMatches}</span>
                      </div>
                    )}

                    {/* Actions Row */}
                    <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center gap-2">
                      {isInternal ? (
                        <Link
                          to={r.url}
                          className="inline-flex items-center gap-1.5 bg-[#022bf8] hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow-sm transition"
                        >
                          <span>View Job Details</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      ) : (
                        <a
                          target="_blank"
                          rel="noreferrer"
                          href={r.url}
                          className="inline-flex items-center gap-1.5 bg-[#022bf8] hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow-sm transition"
                        >
                          <span>Open Job Link</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}

                      {r.source !== "LinkedIn Jobs" && (
                        <a
                          target="_blank"
                          rel="noreferrer"
                          href={`https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(r.title + ' ' + (r.company || ''))}`}
                          className="inline-flex items-center gap-1.5 bg-[#0a66c2] hover:bg-[#084e96] text-white font-semibold text-xs px-3.5 py-2 rounded-xl shadow-sm transition"
                        >
                          <span>Search on LinkedIn</span>
                        </a>
                      )}

                      {r.source !== "SEEK Jobs" && (
                        <a
                          target="_blank"
                          rel="noreferrer"
                          href={`https://www.seek.com.au/jobs?keywords=${encodeURIComponent(r.title)}`}
                          className="inline-flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-xs px-3.5 py-2 rounded-xl border border-gray-200 transition"
                        >
                          <span>Search on SEEK</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Token Alert Modal when tokens are low */}
      <TokenAlertModal
        isOpen={showTokenModal}
        onClose={() => setShowTokenModal(false)}
        cost={5}
        actionName="AI Job Search"
        user={user}
      />

      <Footer />
    </div>
  );
};

export default AIJobFinder;

