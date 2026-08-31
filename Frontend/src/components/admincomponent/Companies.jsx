import React, { useEffect, useState } from "react";
import Navbar from "../components_lite/Navbar";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import CompaniesTable from "./CompaniesTable";
import { useNavigate } from "react-router-dom";

import useGetAllCompanies from "@/hooks/usegetAllCompanies";
import { useDispatch, useSelector } from "react-redux";
import { setSearchCompanyByText } from "@/redux/companyslice";

/**
 * Companies Component
 *
 * What it does: Renders the page that lists all companies registered by the recruiter.
 * Provides a search/filter input and a button to create a new company.
 * Why it exists: Central hub for recruiters to manage all their registered companies.
 */
const Companies = () => {
  const navigate = useNavigate();

  // Fetch the current logged-in user from Redux to check account status
  const { user } = useSelector((store) => store.auth);

  // Custom hook: fetches all companies for the current recruiter on mount and stores them in Redux
  useGetAllCompanies();

  // Local state for the search/filter text input
  const [input, setInput] = useState("");
  const dispatch = useDispatch();

  /**
   * useEffect to sync the search text to the Redux store.
   * The CompaniesTable component reads this value and filters its rows accordingly.
   */
  useEffect(() => {
    dispatch(setSearchCompanyByText(input));
  }, [input]);

  return (
    <div>
      <Navbar />
      <div className=" max-w-6xl mx-auto my-10">
        <div className="flex items-center justify-between my-5">
          {/* Search input to filter the company list by name */}
          <Input
            className="w-fit"
            placeholder="Filter by Name"
            onChange={(e) => setInput(e.target.value)}
          ></Input>

          {/*
            Add Company button.
            Disabled if the recruiter's account is still 'pending' admin approval.
          */}
          <Button
            onClick={() => navigate("/admin/companies/create")}
            disabled={user?.status === "pending"}
            className={user?.status === "pending" ? "opacity-50 cursor-not-allowed" : ""}
          >
            Add Company
          </Button>
        </div>

        {/* Warning banner shown to recruiters whose accounts are awaiting approval */}
        {user?.status === "pending" && (
          <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-5 text-amber-700">
            <strong>Account Pending:</strong> Your recruiter account is currently under review by our administration. You will not be able to add new companies until you are approved.
          </div>
        )}

        {/* Table that displays the filtered companies from Redux state */}
        <div>
          <CompaniesTable />
        </div>
      </div>
    </div>
  );
};

export default Companies;
