import React, { useEffect, useState } from "react";
import Navbar from "../components_lite/Navbar";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { useSelector } from "react-redux";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import axios from "axios";
import { JOB_API_ENDPOINT } from "@/utils/data";
import { toast } from "sonner";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import useGetAllCompanies from "@/hooks/usegetAllCompanies";
import CompanyDetailsCard from "./CompanyDetailsCard";

/**
 * EditJob Component
 *
 * What it does: Allows a recruiter to edit the details of an existing job posting.
 * Why it exists: Jobs may need to be updated after posting (e.g., salary changes, new requirements).
 *
 * Flow:
 * 1. On mount, it fetches the current job details using the job ID from the URL.
 * 2. Pre-fills the form with the existing values.
 * 3. On submit, it sends a PUT request to update the job in the database.
 */
const EditJob = () => {
  // Get the job ID from the URL params (e.g., /admin/jobs/:id/edit)
  const params = useParams();
  const navigate = useNavigate();

  // Custom hook to ensure the recruiter's companies are loaded in Redux
  useGetAllCompanies();

  const { companies } = useSelector((store) => store.company);

  // 'loading' controls the submit button spinner
  const [loading, setLoading] = useState(false);
  // 'fetching' controls the full-page loader while the job data is being fetched
  const [fetching, setFetching] = useState(true);
  // Tracks the company object currently selected in the dropdown
  const [selectedCompany, setSelectedCompany] = useState(null);

  /**
   * Form input state.
   * Pre-populated from the API after the job is fetched.
   */
  const [input, setInput] = useState({
    title: "",
    description: "",
    requirements: "",   // Will be joined from array to comma-separated string
    salary: "",
    location: "",
    jobType: "",
    experience: "",
    position: "",
    companyId: "",
  });

  /**
   * Generic change handler for text/number inputs.
   * Uses the input's 'name' attribute to dynamically update the correct state field.
   */
  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };

  /**
   * selectChangeHandler
   *
   * Handles the company dropdown change.
   * Finds the company by its _id and updates both the form state and the selectedCompany state.
   * Note: EditJob uses the company's _id as the dropdown value (unlike PostJob which uses name).
   */
  const selectChangeHandler = (companyId) => {
    const company = companies.find((item) => String(item._id) === String(companyId));
    setSelectedCompany(company || null);
    setInput({ ...input, companyId: String(companyId) });
  };

  /**
   * Derived value: the currently active company to display in the CompanyDetailsCard.
   * Priority: explicitly selected by user > matched from form's companyId > null.
   */
  const activeCompany =
    selectedCompany ||
    companies.find((item) => String(item._id) === String(input.companyId)) ||
    null;

  /**
   * useEffect to synchronize the selectedCompany state when 'input.companyId'
   * or the 'companies' list is loaded/changed.
   */
  useEffect(() => {
    if (input.companyId && companies.length > 0) {
      const company = companies.find(
        (item) => String(item._id) === String(input.companyId)
      );
      if (company) {
        setSelectedCompany(company);
      }
    }
  }, [input.companyId, companies]);

  /**
   * useEffect to fetch the existing job data from the backend when the component mounts.
   *
   * Flow:
   * 1. Uses the job ID from URL params to make a GET request.
   * 2. Pre-fills the form with the received job data.
   * 3. If the job's requirements are an array, joins them into a comma-separated string.
   * 4. Redirects to /admin/jobs if the fetch fails.
   */
  useEffect(() => {
    const fetchJob = async () => {
      try {
        setFetching(true);
        const res = await axios.get(`${JOB_API_ENDPOINT}/admin/${params.id}`, {
          withCredentials: true,
        });
        if (res.data?.success) {
          const job = res.data.job;
          setSelectedCompany(job.company || null);
          setInput({
            title: job.title || "",
            description: job.description || "",
            // Requirements may come back as an array; convert to comma-separated string for the input
            requirements: Array.isArray(job.requirements)
              ? job.requirements.join(", ")
              : job.requirements || "",
            salary: job.salary || "",
            location: job.location || "",
            jobType: job.jobType || "",
            experience: job.experience ?? "",
            position: job.position ?? "",
            companyId: String(job.company?._id || job.company || ""),
          });
        }
      } catch (error) {
        toast.error(error?.response?.data?.message || "Failed to load job");
        navigate("/admin/jobs");
      } finally {
        setFetching(false);
      }
    };

    if (params.id) {
      fetchJob();
    }
  }, [params.id, navigate]);

  /**
   * submitHandler
   *
   * What it does: Sends the updated form data to the backend via a PUT request.
   * On success, navigates back to the admin jobs list.
   */
  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axios.put(
        `${JOB_API_ENDPOINT}/update/${params.id}`,
        input,
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        navigate("/admin/jobs");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update job");
    } finally {
      setLoading(false);
    }
  };

  // Show a full-page spinner while the job data is being loaded from the server
  if (fetching) {
    return (
      <div>
        <Navbar />
        <div className="flex justify-center items-center my-20">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="max-w-4xl mx-auto my-10">
        <div className="flex items-center gap-5 p-2 mb-4">
          {/* Back button to return to the jobs list without saving */}
          <Button
            type="button"
            onClick={() => navigate("/admin/jobs")}
            variant="outline"
            className="flex items-center gap-2 text-gray-500 font-semibold"
          >
            <ArrowLeft />
            <span>Back</span>
          </Button>
          <h1 className="font-bold text-xl">Edit Job</h1>
        </div>

        <form
          onSubmit={submitHandler}
          className="p-8 border border-gray-200 shadow-sm rounded-lg"
        >
          <div className="grid grid-cols-2 gap-5">
            {/* ─── Text/Number Fields ──────────────────────────── */}
            <div>
              <Label>Title</Label>
              <Input type="text" name="title" value={input.title} onChange={changeEventHandler} />
            </div>
            <div>
              <Label>Description</Label>
              <Input name="description" value={input.description} onChange={changeEventHandler} />
            </div>
            <div>
              <Label>Location</Label>
              <Input type="text" name="location" value={input.location} onChange={changeEventHandler} />
            </div>
            <div>
              <Label>Salary</Label>
              <Input type="text" name="salary" value={input.salary} onChange={changeEventHandler} />
            </div>
            <div>
              <Label>Position</Label>
              <Input type="number" name="position" value={input.position} onChange={changeEventHandler} />
            </div>
            <div>
              <Label>Requirements</Label>
              <Input
                type="text"
                name="requirements"
                value={input.requirements}
                onChange={changeEventHandler}
                placeholder="Comma separated values"
              />
            </div>
            <div>
              <Label>Experience (Years)</Label>
              <Input type="number" name="experience" value={input.experience} onChange={changeEventHandler} />
            </div>
            <div>
              <Label>Job Type</Label>
              <Input type="text" name="jobType" value={input.jobType} onChange={changeEventHandler} />
            </div>

            {/* ─── Company Selector ─────────────────────────────── */}
            <div className="col-span-2">
              <Label>Company</Label>
              {companies.length > 0 ? (
                // The 'key' prop forces the Select to re-render when companyId changes,
                // which correctly sets the initial selected value.
                <Select
                  key={input.companyId || "no-company"}
                  value={input.companyId || undefined}
                  onValueChange={selectChangeHandler}
                >
                  <SelectTrigger className="w-full my-1">
                    <SelectValue placeholder="Select a Company" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {companies.map((company) => (
                        <SelectItem key={company._id} value={String(company._id)}>
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              ) : (
                <p className="my-1 text-sm text-gray-500">No companies found.</p>
              )}

              {/* Shows a card preview of the currently selected company's details */}
              <CompanyDetailsCard
                company={activeCompany}
                onViewEdit={
                  activeCompany?._id
                    ? () => navigate(`/admin/companies/${activeCompany._id}`)
                    : undefined
                }
              />
            </div>
          </div>

          {/* ─── Submit / Loading Button ─────────────────────── */}
          <div className="flex items-center justify-center mt-5">
            {loading ? (
              <Button type="button" className="w-full">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait
              </Button>
            ) : (
              <Button type="submit" className="w-full bg-black hover:bg-blue-600">
                Update Job
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditJob;
