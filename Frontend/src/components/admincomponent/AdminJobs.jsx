import React, { useEffect, useState } from "react";
import Navbar from "../components_lite/Navbar";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import AdminJobsTable from "./AdminJobsTable";
import useGetAllAdminJobs from "@/hooks/useGetAllJAdminobs";
import { setSearchJobByText } from "@/redux/jobSlice";

/**
 * AdminJobs Component
 * 
 * What it does: Renders the dashboard page for recruiters to view and filter the jobs they have posted.
 * Why it exists: Provides a centralized UI for recruiters to manage their job listings and initiate new job posts.
 */
const AdminJobs = () => {
  // Custom hook that automatically fetches all jobs created by this recruiter and stores them in Redux
  useGetAllAdminJobs();
  
  const navigate = useNavigate();
  // Fetch the authenticated user object from the Redux store
  const { user } = useSelector((store) => store.auth);

  // Local state to manage the text input for filtering jobs
  const [input, setInput] = useState("");
  const dispatch = useDispatch();

  /**
   * useEffect hook to update the global search filter in Redux
   * 
   * Flow: Whenever the 'input' state changes (user types in the search bar), 
   * it dispatches an action to update 'searchJobByText' in the Redux store.
   * The AdminJobsTable component then listens to this Redux state to filter its rows.
   */
  useEffect(() => {
    dispatch(setSearchJobByText(input));
  }, [input]);

  return (
    <div>
      <Navbar />
      <div className=" max-w-6xl mx-auto my-10">
        <div className="flex items-center justify-between my-5">
          {/* Search Input for filtering jobs */}
          <Input
            className="w-fit"
            placeholder="Filter by Name & Jobs"
            onChange={(e) => setInput(e.target.value)}
          ></Input>
          
          {/* 
            Button to post a new job. 
            Logic: It is disabled if the recruiter's account status is still 'pending'.
          */}
          <Button
            onClick={() => navigate("/admin/jobs/create")}
            disabled={user?.status === "pending"}
            className={user?.status === "pending" ? "opacity-50 cursor-not-allowed" : ""}
          >
            Post new Job
          </Button>
        </div>
        
        {/* Warning banner shown only to recruiters whose accounts have not yet been approved by an admin */}
        {user?.status === "pending" && (
          <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-5 text-amber-700">
            <strong>Account Pending:</strong> Your recruiter account is currently under review by our administration. You will not be able to post new jobs until you are approved.
          </div>
        )}
        
        {/* Table component that consumes the Redux state to display the filtered jobs */}
        <div>
          <AdminJobsTable />
        </div>
      </div>
    </div>
  );
};

export default AdminJobs;
