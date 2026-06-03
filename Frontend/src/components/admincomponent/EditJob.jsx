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

const EditJob = () => {
  const params = useParams();
  const navigate = useNavigate();
  useGetAllCompanies();

  const { companies } = useSelector((store) => store.company);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [input, setInput] = useState({
    title: "",
    description: "",
    requirements: "",
    salary: "",
    location: "",
    jobType: "",
    experience: "",
    position: "",
    companyId: "",
  });

  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };

  const selectChangeHandler = (companyId) => {
    const company = companies.find((item) => String(item._id) === String(companyId));
    setSelectedCompany(company || null);
    setInput({ ...input, companyId: String(companyId) });
  };

  const activeCompany =
    selectedCompany ||
    companies.find((item) => String(item._id) === String(input.companyId)) ||
    null;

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
            <div>
              <Label>Title</Label>
              <Input
                type="text"
                name="title"
                value={input.title}
                onChange={changeEventHandler}
              />
            </div>
            <div>
              <Label>Description</Label>
              <Input
                name="description"
                value={input.description}
                onChange={changeEventHandler}
              />
            </div>
            <div>
              <Label>Location</Label>
              <Input
                type="text"
                name="location"
                value={input.location}
                onChange={changeEventHandler}
              />
            </div>
            <div>
              <Label>Salary</Label>
              <Input
                type="text"
                name="salary"
                value={input.salary}
                onChange={changeEventHandler}
              />
            </div>
            <div>
              <Label>Position</Label>
              <Input
                type="number"
                name="position"
                value={input.position}
                onChange={changeEventHandler}
              />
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
              <Input
                type="number"
                name="experience"
                value={input.experience}
                onChange={changeEventHandler}
              />
            </div>
            <div>
              <Label>Job Type</Label>
              <Input
                type="text"
                name="jobType"
                value={input.jobType}
                onChange={changeEventHandler}
              />
            </div>
            <div className="col-span-2">
              <Label>Company</Label>
              {companies.length > 0 ? (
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
