import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Briefcase } from "lucide-react";
import JobCards from "./JobCards";
import { Button } from "../ui/button";

const LatestJobs = ({ jobs = [] }) => {
  const displayJobs = jobs.slice(0, 6);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
            Fresh opportunities
          </p>
          <h2 className="mt-1 text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Latest &amp; top{" "}
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              job openings
            </span>
          </h2>
          <p className="mt-2 text-gray-500">
            Hand-picked roles — click any card to view full details
          </p>
        </div>
        <Button
          asChild
          variant="outline"
          className="w-fit shrink-0 rounded-full border-blue-200 text-blue-700 hover:bg-blue-50"
        >
          <Link to="/jobs">
            View all jobs
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>

      {displayJobs.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
          <Briefcase className="mx-auto h-12 w-12 text-gray-300" />
          <p className="mt-4 font-medium text-gray-600">No jobs available yet</p>
          <p className="mt-1 text-sm text-gray-400">Check back soon for new openings</p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayJobs.map((job, index) =>
            job?._id ? (
              <JobCards key={job._id} job={job} />
            ) : (
              <span key={`invalid-job-${index}`} className="text-gray-500">
                Invalid job data
              </span>
            )
          )}
        </div>
      )}
    </section>
  );
};

export default LatestJobs;
