import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";

import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Edit2, Eye, MoreHorizontal } from "lucide-react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

/**
 * Helper function to generate initials for a company logo fallback.
 * 
 * What it does: Takes a full company name (e.g., "Google Inc") and returns up to 2 uppercase initials (e.g., "GI").
 * Why it exists: Used to display a placeholder avatar when the company hasn't uploaded a logo.
 */
const getCompanyInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
};

/**
 * AdminJobsTable Component
 * 
 * What it does: Renders a data table listing all jobs posted by the current recruiter.
 * Includes features to search/filter jobs and provides actions (Edit, View Applicants).
 */
const AdminJobsTable = () => {
  // Extract global state slices from Redux
  const { companies } = useSelector((store) => store.company);
  const { allAdminJobs, searchJobByText } = useSelector((store) => store.job);

  const navigate = useNavigate();

  // Local state to store the currently visible (filtered) list of jobs in the table
  const [filterJobs, setFilterJobs] = useState(allAdminJobs);

  /**
   * useEffect to handle search filtering.
   * 
   * Flow: Runs whenever the complete job list ('allAdminJobs') or search text ('searchJobByText') changes.
   * If there's search text, it filters the jobs by title or company name.
   */
  useEffect(() => {
    const filteredJobs =
      allAdminJobs.length >= 0 &&
      allAdminJobs.filter((job) => {
        if (!searchJobByText) {
          return true;
        }
        return (
          job.title?.toLowerCase().includes(searchJobByText.toLowerCase()) ||
          job?.company?.name
            ?.toLowerCase()
            .includes(searchJobByText.toLowerCase())
        );
      });
    setFilterJobs(filteredJobs);
  }, [allAdminJobs, searchJobByText]);

  // Diagnostic log (optional, consider removing in production)
  console.log("COMPANIES", companies);

  // Guard clause: if companies haven't loaded yet, show a simple loading state
  if (!companies) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <Table>
        <TableCaption>Your recent Posted Jobs</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-14">S.N.</TableHead>
            <TableHead>Company Name</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-center">Applicants</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {/* Handle empty state if no jobs exist or match the search filter */}
          {filterJobs.length === 0 ? (
            <span>No Job Added</span>
          ) : (
            filterJobs?.map((job, index) => {
              // Calculate total number of applicants. Falls back to length of array or 0.
              const applicantCount =
                job?.applicantCount ?? job?.applications?.length ?? 0;

              return (
                <TableRow key={job._id}>
                  <TableCell className="text-gray-600 font-medium">{index + 1}</TableCell>
                  <TableCell>
                    {job?.company?._id ? (
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarImage
                            src={job.company.logo}
                            alt={`${job.company.name} logo`}
                          />
                          <AvatarFallback className="bg-blue-100 text-blue-700 text-xs font-semibold">
                            {getCompanyInitials(job.company.name)}
                          </AvatarFallback>
                        </Avatar>
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/companies/${job.company._id}`)}
                          className="text-left font-medium text-blue-500 transition-colors duration-200 hover:text-blue-800"
                        >
                          {job.company.name}
                        </button>
                      </div>
                    ) : (
                      "N/A"
                    )}
                  </TableCell>
                  <TableCell>{job.title}</TableCell>
                  <TableCell>{job.createdAt.split("T")[0]}</TableCell>
                  <TableCell className="text-center">
                    <button
                      type="button"
                      onClick={() => navigate(`/admin/jobs/${job._id}/applicants`)}
                      className="inline-flex min-w-8 items-center justify-center rounded-full bg-blue-50 px-2.5 py-1 text-sm font-semibold text-blue-700 hover:bg-blue-100 transition-colors"
                      title="View applicants"
                    >
                      {applicantCount}
                    </button>
                  </TableCell>
                  <TableCell className="text-right cursor-pointer">
                    {/* Popover menu for row actions (Edit, View Applicants) */}
                    <Popover>
                      <PopoverTrigger>
                        <MoreHorizontal />
                      </PopoverTrigger>
                      <PopoverContent className="w-32">
                        <div
                          onClick={() => navigate(`/admin/jobs/${job._id}/edit`)}
                          className="flex items-center gap-2 w-fit cursor-pointer mb-1"
                        >
                          <Edit2 className="w-4" />
                          <span>Edit</span>
                        </div>
                        <hr />
                        <div onClick={() => navigate(`/admin/jobs/${job._id}/applicants`)} className="flex items-center gap-2 w-fit cursor-pointer mt-1">
                          <Eye className="w-4"></Eye>
                          <span>Applicants</span>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default AdminJobsTable;
