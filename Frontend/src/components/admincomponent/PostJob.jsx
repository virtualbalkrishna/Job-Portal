import React, { useState } from "react";
import Navbar from "../components_lite/Navbar";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { useSelector } from "react-redux";
import store from "@/redux/store";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import axios from "axios";
import { JOB_API_ENDPOINT } from "@/utils/data";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";

// (Legacy) An array used in earlier iterations; kept to avoid breaking imports.
const companyArray = [];

/**
 * PostJob Component
 *
 * What it does: Provides a form for recruiters to publish a new job listing.
 * Why it exists: This is how new jobs enter the system. The recruiter fills in
 * details and the form submits the data to the backend to create a Job document.
 */
const PostJob = () => {
  /**
   * Form state object.
   * Each key maps to a field in the job posting form.
   * 'companyId' is set via the dropdown, not a text input.
   */
  const [input, setInput] = useState({
    title: "",
    description: "",
    requirements: "",  // Comma-separated skills/requirements string
    salary: "",
    location: "",
    jobType: "",       // e.g. "Full-time", "Part-time", "Remote"
    experience: "",    // Years of experience required
    position: 0,       // Number of open positions
    companyId: "",     // MongoDB _id of the selected company
  });

  const navigate = useNavigate();
  // Get all companies owned by this recruiter from Redux (populated on login)
  const { companies } = useSelector((store) => store.company);

  /**
   * Generic change handler for all text/number inputs.
   * Dynamically updates the corresponding key in the 'input' state
   * using the input element's 'name' attribute.
   */
  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };

  // Controls the loading spinner on the submit button
  const [loading, setLoading] = useState(false);

  /**
   * selectChangeHandler
   *
   * What it does: Handles the company dropdown selection.
   * Finds the selected company by matching the lowercase name,
   * then stores its MongoDB ID in the form state.
   */
  const selectChangeHandler = (value) => {
    const selectedCompany = companies.find(
      (company) => company.name.toLowerCase() === value
    );
    setInput({ ...input, companyId: selectedCompany._id });
  };

  /**
   * submitHandler
   *
   * What it does: Submits the job form data to the backend.
   * Flow:
   * 1. Prevents default browser form submission.
   * 2. Makes a POST request to create a new Job document.
   * 3. On success, navigates back to the admin jobs list.
   * 4. Handles API-specific error messages gracefully.
   */
  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axios.post(`${JOB_API_ENDPOINT}/post`, input, {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      });
      if (res.data.success) {
        toast.success(res.data.message);
        navigate("/admin/jobs");
      } else {
        toast.error(res.data.message);
        navigate("/admin/jobs");
      }
    } catch (error) {
      // Show the server's validation message if available, otherwise a generic error
      if (error.response && error.response.data) {
        toast.error(error.response.data.message || "Something went wrong");
      } else {
        toast.error("An unexpected error occurred");
      }
      
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="flex items-center justify-center w-screen my-5">
        <form
          onSubmit={submitHandler}
          className="p-8 max-w-4xl border border-gray-500 shadow-sm hover:shadow-xl hover:shadow- rounded-lg"
        >
          <div className="grid grid-cols-2 gap-5">
            {/* ─── Text & Number Input Fields ─────────────────────────── */}
            <div>
              <Label>Title</Label>
              <Input
                type="text"
                name="title"
                value={input.title}
                placeholder="Enter job title"
                className="focus-visible:ring-offset-0 focus-visible:ring-0 my-1 hover:shadow-blue-400"
                onChange={changeEventHandler}
              />
            </div>
            <div>
              <Label>Description</Label>
              <Input
                name="description"
                value={input.description}
                placeholder="Enter job description"
                className="focus-visible:ring-offset-0 focus-visible:ring-0 my-1 hover:shadow-blue-400 "
                onChange={changeEventHandler}
              />
            </div>
            <div>
              <Label>Location</Label>
              <Input
                type="text"
                name="location"
                value={input.location}
                placeholder="Enter job location"
                className="focus-visible:ring-offset-0 focus-visible:ring-0 my-1 hover:shadow-blue-400"
                onChange={changeEventHandler}
              />
            </div>
            <div>
              <Label>Salary</Label>
              <Input
                type="text"
                name="salary"
                value={input.salary}
                placeholder="e.g. 20LPA, 50k, 30000/month"
                className="focus-visible:ring-offset-0 focus-visible:ring-0 my-1 hover:shadow-blue-400"
                onChange={changeEventHandler}
              />
            </div>
            <div>
              <Label>Position</Label>
              <Input
                type="number"
                name="position"
                value={input.position}
                placeholder="Enter job position"
                className="focus-visible:ring-offset-0 focus-visible:ring-0 my-1 hover:shadow-blue-400"
                onChange={changeEventHandler}
              />
            </div>
            <div>
              <Label>Requirements</Label>
              <Input
                type="text"
                name="requirements"
                value={input.requirements}
                placeholder="Enter job requirements"
                className="focus-visible:ring-offset-0 focus-visible:ring-0 my-1 hover:shadow-blue-400"
                onChange={changeEventHandler}
              />
            </div>

            <div>
              <Label>Experience</Label>
              <Input
                type="number"
                name="experience"
                value={input.experience}
                placeholder="Enter job experience"
                className="focus-visible:ring-offset-0 focus-visible:ring-0 my-1 hover:shadow-blue-400"
                onChange={changeEventHandler}
              />
            </div>
            <div>
              <Label>Job Type</Label>
              <Input
                type="text"
                name="jobType"
                value={input.jobType}
                placeholder="Enter job type"
                className="focus-visible:ring-offset-0 focus-visible:ring-0 my-1 hover:shadow-blue-400"
                onChange={changeEventHandler}
              />
            </div>

            {/* ─── Company Dropdown ────────────────────────────────────── */}
            <div>
              {/* Only show the company selector if the recruiter has at least one company */}
              {companies.length > 0 && (
                <Select onValueChange={selectChangeHandler}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select a Company" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {companies.map((company) => (
                        <SelectItem
                          key={company._id}
                          value={company.name.toLowerCase()}
                        >
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>

          {/* ─── Submit Button ───────────────────────────────────────── */}
          <div className="flex items-center justify-center mt-5">
            {/* Show a spinner while the API request is in progress */}
            {loading ? (
              <Button className="w-full px-4 py-2 text-sm text-white bg-black rounded-md ">
                {" "}
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait{" "}
              </Button>
            ) : (
              <Button
                type="submit"
                className="w-full px-4 py-2 text-sm text-white bg-black rounded-md hover:bg-blue-600"
              >
                Post Job
              </Button>
            )}
          </div>

          {/* Remind the recruiter to register a company if they haven't yet */}
          {companies.length === 0 && (
            <p className="text-sm font-bold my-3 text-center text-red-600">
              *Please register a company to post jobs.*
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

export default PostJob;
