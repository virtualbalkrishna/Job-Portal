import { useEffect, useMemo, useState } from "react";
import Navbar from "./Navbar";
import axios from "axios";
import { USER_API_ENDPOINT } from "@/utils/data";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { BookmarkX, Building2, MapPin, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { setUser } from "@/redux/authSlice";
import { getCompanyMapUrl } from "@/utils/companyUtils";

const SavedJobs = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const job of jobs) {
      const key = job?.company?._id || job?.company?.name || "unknown";
      if (!map.has(key)) map.set(key, { company: job?.company, jobs: [] });
      map.get(key).jobs.push(job);
    }
    return Array.from(map.values());
  }, [jobs]);

  const fetchSaved = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${USER_API_ENDPOINT}/saved-jobs`, {
        withCredentials: true,
      });
      if (res.data?.success) {
        setJobs(res.data.jobs || []);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load saved jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchSaved();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  const unsave = async (jobId) => {
    if (!jobId) return;
    try {
      const res = await axios.post(
        `${USER_API_ENDPOINT}/saved-jobs/${jobId}`,
        {},
        { withCredentials: true }
      );
      if (res.data?.success) {
        dispatch(setUser({ ...user, savedJobs: res.data.savedJobs || [] }));
        setJobs((prev) => prev.filter((j) => String(j?._id) !== String(jobId)));
        toast.success("Removed from saved");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to remove saved job");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">Saved jobs</h1>
            <p className="text-gray-600">
              Your bookmarked jobs, grouped by company.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => navigate("/jobs")}
            className="w-fit"
          >
            Browse jobs
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>

        {loading ? (
          <div className="rounded-2xl border bg-white p-8 text-center text-gray-600">
            Loading saved jobs...
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border bg-white p-10 text-center">
            <p className="text-lg font-semibold text-gray-900">No saved jobs</p>
            <p className="mt-1 text-gray-600">
              Open a job card and click <span className="font-semibold">Save for later</span>.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {grouped.map((group) => (
              <div
                key={group.company?._id || group.company?.name}
                className="rounded-2xl border bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-gray-900">
                        {group.company?.name || "Company"}
                      </p>
                      {group.company?.location && (
                        (() => {
                          const mapUrl = getCompanyMapUrl(group.company);
                          if (mapUrl) {
                            return (
                              <a
                                href={mapUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-sm text-gray-600 hover:text-blue-600 hover:underline transition-colors"
                              >
                                <MapPin className="h-4 w-4" />
                                {group.company.location}
                              </a>
                            );
                          }
                          return (
                            <p className="flex items-center gap-1 text-sm text-gray-600">
                              <MapPin className="h-4 w-4" />
                              {group.company.location}
                            </p>
                          );
                        })()
                      )}
                    </div>
                  </div>

                  <p className="text-sm font-medium text-gray-600">
                    {group.jobs.length} saved
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {group.jobs.map((job) => (
                    <div
                      key={job._id}
                      className="rounded-xl border bg-gray-50 p-4 hover:bg-gray-100"
                    >
                      <p className="text-sm font-semibold text-gray-900 line-clamp-1">
                        {job.title}
                      </p>
                      <p className="mt-1 text-xs text-gray-600 line-clamp-2">
                        {job.description}
                      </p>

                      <div className="mt-4 flex items-center justify-between gap-3">
                        <Button
                          variant="outline"
                          className="h-9"
                          onClick={() => navigate(`/description/${job._id}`)}
                        >
                          Details
                        </Button>
                        <Button
                          className="h-9 bg-red-600 hover:bg-red-700"
                          onClick={() => unsave(job._id)}
                        >
                          <BookmarkX className="mr-2 h-4 w-4" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedJobs;

