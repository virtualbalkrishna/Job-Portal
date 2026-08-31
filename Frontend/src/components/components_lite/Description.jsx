import React, { useEffect, useState } from "react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useNavigate, useParams } from "react-router-dom";
import { JOB_API_ENDPOINT, APPLICATION_API_ENDPOINT } from "@/utils/data";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { setSingleJob } from "@/redux/jobSlice";
import { setUser } from "@/redux/authSlice";
import TokenAlertModal from "./TokenAlertModal";
import { toast } from "sonner";
import { formatSalary } from "@/utils/salary";
import { getCompanyMapUrl, getCompanyEmbedMapUrl } from "@/utils/companyUtils";
import Navbar from "./Navbar";
import Footer from "./Footer";
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  Globe,
  Loader2,
  MapPin,
  Users,
  Wallet,
  Clock,
  Building2,
  CheckCircle2,
  UserCircle,
  Mail,
  Phone,
  BadgeCheck,
} from "lucide-react";

const getInitials = (name) => {
  if (!name) return "CO";
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
};

const DetailItem = ({ icon: Icon, label, value, valueClass = "text-gray-800" }) => (
  <div className="flex items-start gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
      <Icon className="h-5 w-5" />
    </div>
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className={`mt-1 text-sm font-semibold ${valueClass}`}>{value}</p>
    </div>
  </div>
);

/**
 * Description Component
 * 
 * What it does: Renders the detailed view of a specific job posting, including company info, requirements, and an "Apply" button.
 * Why it exists: Serves as the main detail page for candidates evaluating a job opportunity.
 */
const Description = () => {
  // Extract the job ID from the URL parameter (e.g., /description/64abc123)
  const params = useParams();
  const jobId = params.id;
  const navigate = useNavigate();

  // Access global state from Redux store for the current job and authenticated user
  const { singleJob } = useSelector((store) => store.job);
  const dispatch = useDispatch();
  
  // Local UI states to manage loading screens and button activity
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);
  
  const { user } = useSelector((store) => store.auth);

  // Safely extract nested company and recruiter data from the job object
  const company = singleJob?.company;
  const recruiter = singleJob?.created_by;
  
  // Format requirements into an array whether it arrives as a string or array
  const requirements = Array.isArray(singleJob?.requirements)
    ? singleJob.requirements
    : singleJob?.requirements
    ? String(singleJob.requirements).split(",")
    : [];

  // Determine if the currently logged-in user has already applied for this specific job
  // Logic: 
  // 1. Ensure user is logged in (!!user).
  // 2. Iterate through job.applications.
  // 3. Match application.applicant ID against user._id safely.
  const isInitiallyApplied =
    !!user &&
    (singleJob?.applications?.some(
      (application) =>
        (application.applicant && String(application.applicant) === String(user._id)) ||
        (application.applicant?._id && String(application.applicant._id) === String(user._id))
    ) || false);

  // State to track if the apply button should say "Apply Now" or "Already Applied"
  const [isApplied, setIsApplied] = useState(isInitiallyApplied);

  /**
   * applyJobHandler
   * 
   * What it does: Sends an API request to the backend to apply for the current job.
   * Return value: None (async UI update).
   * Flow: Checks auth, prevents recruiters from applying, calls API, updates local and Redux state on success.
   */
  const applyJobHandler = () => {
    // Prevent unauthenticated users from applying
    if (!user) {
      toast.error("Please login as a student to apply");
      navigate("/login");
      return;
    }
    // Prevent users with 'recruiter' roles from applying to jobs
    if (user?.role?.toLowerCase() === "recruiter") {
      toast.error("Recruiters cannot apply for jobs");
      return;
    }

    if (user?.role?.toLowerCase() === "student") {
      const hasResume = !!(user?.profile?.resume || user?.profile?.resumeOriginalName);
      const hasSkills = !!(user?.profile?.skills && user.profile.skills.length > 0 && user.profile.skills.some(s => s && s.trim().length > 0));
      
      if (!hasResume || !hasSkills) {
        let msg = "Please complete your profile before applying. ";
        if (!hasResume && !hasSkills) {
          msg += "You must upload a resume and add skills to your profile.";
        } else if (!hasResume) {
          msg += "You must upload a resume to your profile.";
        } else {
          msg += "You must add at least one skill to your profile.";
        }
        toast.error(msg);
        setTimeout(() => {
          navigate("/profile");
        }, 2000);
        return;
      }
    }

    setIsTokenModalOpen(true);
  };

  const confirmApplyJob = async () => {
    setIsTokenModalOpen(false);
    try {
      setApplying(true); // Disable button and show spinner
      
      // API call to backend route to create an application document
      const res = await axios.get(
        `${APPLICATION_API_ENDPOINT}/apply/${jobId}`,
        { withCredentials: true }
      );
      
      // On success, instantly update UI and Redux to reflect the applied status without needing a page refresh
      if (res.data.success) {
        setIsApplied(true);
        if (res.data.user) {
          dispatch(setUser(res.data.user));
        }
        dispatch(
          setSingleJob({
            ...singleJob,
            applications: [
              ...(singleJob.applications || []),
              { applicant: user?._id },
            ],
          })
        );
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to apply");
    } finally {
      setApplying(false);
    }
  };

  /**
   * useEffect hook to fetch job data on component mount
   * 
   * Why it exists: We need to pull the latest job details from the server whenever the user lands on this page or the job ID changes.
   */
  useEffect(() => {
    const fetchSingleJobs = async () => {
      setLoading(true);
      try {
        // Fetch detailed job document from backend
        const res = await axios.get(`${JOB_API_ENDPOINT}/get/${jobId}`, {
          withCredentials: true,
        });
        
        if (res.data.success) {
          // Update Redux state with fetched job
          dispatch(setSingleJob(res.data.job));
          
          // Re-evaluate application status for the logged-in user against fresh data
          setIsApplied(
            !!user &&
            (res.data.job.applications?.some(
              (application) =>
                (application.applicant && String(application.applicant) === String(user._id)) ||
                (application.applicant?._id && String(application.applicant._id) === String(user._id))
            ) || false)
          );
        }
      } catch (error) {
        toast.error("Failed to load job details");
        navigate("/jobs"); // Redirect if job doesn't exist
      } finally {
        setLoading(false); // Remove loading spinner
      }
    };

    // Only run fetch if we have a valid jobId in the URL
    if (jobId) fetchSingleJobs();
  }, [jobId, dispatch, navigate, user?._id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  if (!singleJob) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="mx-auto max-w-3xl px-4 py-20 text-center">
          <p className="text-gray-600">Job not found.</p>
          <Button className="mt-4" onClick={() => navigate("/jobs")}>
            Back to Jobs
          </Button>
        </div>
      </div>
    );
  }

  const experienceYears =
    singleJob?.experience !== undefined && singleJob?.experience !== null
      ? `${singleJob.experience} ${Number(singleJob.experience) === 1 ? "Year" : "Years"}`
      : "Not specified";

  const postDate = singleJob?.createdAt?.split("T")[0] || "N/A";
  const applicantCount = singleJob?.applications?.length ?? 0;

  const recruiterBio =
    recruiter?.profile?.bio?.trim() ||
    `Hiring recruiter at ${company?.name || "Balay Job Portal"}. Feel free to apply — applications are reviewed by our team.`;

  const recruiterName = recruiter?.fullname || "Recruiter";

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate(-1)}
          className="mb-6 flex w-fit items-center gap-2 border-gray-200 hover:bg-blue-50 hover:text-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        {/* Company hero */}
        <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-xl shadow-gray-200/50">
          <div className="relative bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 px-6 py-10 sm:px-10">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-16 left-10 h-32 w-32 rounded-full bg-fuchsia-400/20 blur-2xl" />

            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-5">
                <Avatar className="h-24 w-24 border-4 border-white/30 shadow-2xl ring-4 ring-white/20 sm:h-28 sm:w-28">
                  <AvatarImage
                    src={company?.logo}
                    alt={company?.name || "Company"}
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-white/20 text-2xl font-bold text-white backdrop-blur-sm">
                    {getInitials(company?.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="text-white">
                  <p className="text-sm font-medium text-blue-100">Hiring at</p>
                  <h1 className="text-2xl font-extrabold sm:text-3xl">
                    {company?.name || "Company"}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-blue-100">
                    {company?.location && (
                      (() => {
                        const mapUrl = getCompanyMapUrl(company);
                        if (mapUrl) {
                          return (
                            <a
                              href={mapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 hover:underline underline-offset-2"
                            >
                              <MapPin className="h-4 w-4" />
                              {company.location}
                            </a>
                          );
                        }
                        return (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {company.location}
                          </span>
                        );
                      })()
                    )}
                    {company?.website && (
                      <a
                        href={
                          company.website.startsWith("http")
                            ? company.website
                            : `https://${company.website}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 underline-offset-2 hover:underline"
                      >
                        <Globe className="h-4 w-4" />
                        Visit website
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="shrink-0">
                {user?.role?.toLowerCase() !== "recruiter" && (
                  <Button
                    onClick={isApplied ? undefined : applyJobHandler}
                    disabled={isApplied || applying}
                    size="lg"
                    className={`min-w-[160px] rounded-full px-8 font-semibold shadow-lg ${
                      isApplied
                        ? "cursor-not-allowed bg-gray-500 hover:bg-gray-500"
                        : "bg-white text-indigo-700 hover:bg-blue-50"
                    }`}
                  >
                    {applying ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Applying...
                      </>
                    ) : isApplied ? (
                      <>
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Already Applied
                      </>
                    ) : (
                      "Apply Now"
                    )}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Job title strip */}
          <div className="border-b border-gray-100 px-6 py-6 sm:px-10">
            <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              {singleJob?.title}
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge className="border-blue-100 bg-blue-50 text-blue-700">
                {singleJob?.position} Open Positions
              </Badge>
              <Badge className="border-orange-100 bg-orange-50 text-[#FA4F09]">
                {formatSalary(singleJob?.salary)}
              </Badge>
              <Badge className="border-violet-100 bg-violet-50 text-[#6B3AC2]">
                {singleJob?.location}
              </Badge>
              <Badge className="border-gray-200 bg-gray-50 text-gray-800">
                {singleJob?.jobType}
              </Badge>
            </div>
          </div>
        </section>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
          {/* Main content — one panel for role, skills & company */}
          <div>
            <section className="relative overflow-hidden rounded-3xl border border-blue-200/70 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6 shadow-lg shadow-blue-200/30 sm:p-8">
              <div className="pointer-events-none absolute -right-12 top-0 h-40 w-40 rounded-full bg-blue-300/25 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-16 left-0 h-44 w-44 rounded-full bg-indigo-300/20 blur-3xl" />

              <div className="relative rounded-2xl border border-white/80 bg-white/75 p-5 shadow-sm backdrop-blur-sm sm:p-7">
                {/* About this role */}
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    About this role
                  </h3>
                  <p className="mt-4 leading-relaxed text-gray-600">
                    {singleJob?.description || "No description provided."}
                  </p>
                </div>

                {requirements.length > 0 && (
                  <>
                    <div className="my-7 border-t border-blue-100" />
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        Requirements & skills
                      </h3>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {requirements.map((req, index) => (
                          <span
                            key={`${req}-${index}`}
                            className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700"
                          >
                            {String(req).trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {company && (
                  <>
                    <div className="my-7 border-t border-blue-100" />
                    <div>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md">
                          <Building2 className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
                            Employer
                          </p>
                          <h3 className="text-lg font-bold text-gray-900">
                            Company information
                          </h3>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start">
                        <Avatar className="h-20 w-20 shrink-0 border-4 border-white shadow-md ring-4 ring-blue-100">
                          <AvatarImage
                            src={company.logo}
                            alt={company.name}
                            className="object-cover"
                          />
                          <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-xl font-bold text-white">
                            {getInitials(company.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-4">
                          <p className="text-2xl font-extrabold text-gray-900">
                            {company.name}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {company.location && (
                              (() => {
                                const mapUrl = getCompanyMapUrl(company);
                                if (mapUrl) {
                                  return (
                                    <a
                                      href={mapUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-sm font-medium text-blue-800 hover:bg-blue-100 transition-colors"
                                    >
                                      <MapPin className="h-4 w-4 text-blue-600" />
                                      {company.location}
                                    </a>
                                  );
                                }
                                return (
                                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-sm font-medium text-blue-800">
                                    <MapPin className="h-4 w-4 text-blue-600" />
                                    {company.location}
                                  </span>
                                );
                              })()
                            )}
                            {company.website && (
                              <a
                                href={
                                  company.website.startsWith("http")
                                    ? company.website
                                    : `https://${company.website}`
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-800 hover:bg-indigo-100"
                              >
                                <Globe className="h-4 w-4 text-indigo-600" />
                                {company.website.replace(/^https?:\/\//, "")}
                              </a>
                            )}
                          </div>
                          {company.description ? (
                            <p className="leading-relaxed text-gray-600">
                              {company.description}
                            </p>
                          ) : (
                            <p className="text-sm text-gray-500">
                              No company description provided.
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Embedded Map Section */}
                      {(() => {
                        const embedMapUrl = getCompanyEmbedMapUrl(company);
                        if (!embedMapUrl) return null;
                        return (
                          <div className="mt-6 border-t border-blue-100 pt-6">
                            <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-1.5">
                              <MapPin className="h-4 w-4 text-indigo-600" />
                              Company Location Map
                            </h4>
                            <div className="overflow-hidden rounded-2xl border border-gray-200 shadow-inner bg-slate-50">
                              <iframe
                                title="Company Location Map"
                                src={embedMapUrl}
                                width="100%"
                                height="320"
                                style={{ border: 0 }}
                                allowFullScreen=""
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                className="w-full"
                              />
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </>
                )}
              </div>
            </section>
          </div>

          {/* Sidebar — job snapshot */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-500">
                Job overview
              </h3>
              <div className="space-y-3">
                <DetailItem
                  icon={Briefcase}
                  label="Open positions"
                  value={`${singleJob?.position} roles`}
                  valueClass="text-blue-600"
                />
                <DetailItem
                  icon={MapPin}
                  label="Job location"
                  value={singleJob?.location || "N/A"}
                  valueClass="text-blue-600"
                />
                <DetailItem
                  icon={Wallet}
                  label="Salary"
                  value={formatSalary(singleJob?.salary)}
                />
                <DetailItem
                  icon={Clock}
                  label="Experience"
                  value={experienceYears}
                />
                <DetailItem
                  icon={Users}
                  label="Total applicants"
                  value={String(applicantCount)}
                  valueClass="text-blue-600"
                />
                <DetailItem
                  icon={Briefcase}
                  label="Job type"
                  value={singleJob?.jobType || "N/A"}
                />
                <DetailItem
                  icon={Calendar}
                  label="Posted on"
                  value={postDate}
                />
              </div>
            </div>

            {/* Recruiter — single place */}
            {recruiter && (
              <div className="overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-5 shadow-sm">
                <div className="flex items-center gap-2 text-indigo-700">
                  <UserCircle className="h-4 w-4" />
                  <p className="text-xs font-bold uppercase tracking-wider">
                    Posted by
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <Avatar className="h-14 w-14 border-2 border-white shadow-md ring-2 ring-indigo-100">
                    <AvatarImage
                      src={recruiter?.profile?.profilePhoto}
                      alt={recruiterName}
                    />
                    <AvatarFallback className="bg-indigo-100 text-sm font-bold text-indigo-700">
                      {getInitials(recruiterName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-gray-900">{recruiterName}</p>
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                      <BadgeCheck className="h-3 w-3" />
                      Verified Recruiter
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-xs text-gray-500">Posted on {postDate}</p>
                <p className="mt-3 text-sm leading-relaxed text-gray-600">
                  {recruiterBio}
                </p>
                <div className="mt-4 space-y-2 border-t border-indigo-100 pt-3 text-sm">
                  {recruiter?.email && (
                    <a
                      href={`mailto:${recruiter.email}`}
                      className="flex items-center gap-2 font-medium text-indigo-600 hover:underline"
                    >
                      <Mail className="h-4 w-4 shrink-0" />
                      <span className="truncate">{recruiter.email}</span>
                    </a>
                  )}
                  {recruiter?.phoneNumber && (
                    <p className="flex items-center gap-2 text-gray-600">
                      <Phone className="h-4 w-4 shrink-0 text-indigo-500" />
                      {recruiter.phoneNumber}
                    </p>
                  )}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      <TokenAlertModal
        isOpen={isTokenModalOpen}
        onClose={() => setIsTokenModalOpen(false)}
        onConfirm={confirmApplyJob}
        cost={5}
        actionName="Job Application"
        user={user}
      />
      <Footer />
    </div>
  );
};

export default Description;
