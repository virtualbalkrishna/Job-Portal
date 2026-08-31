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
import { Avatar, AvatarImage } from "../ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Edit2, MoreHorizontal } from "lucide-react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import CompanyDetailModal from "./CompanyDetailModal";

/**
 * CompaniesTable Component
 *
 * What it does: Renders a filterable data table of all companies registered by the recruiter.
 * Provides navigation to edit a company's profile, and a modal to view company details.
 * Why it exists: Gives recruiters a central UI to review and manage their companies.
 */
const CompaniesTable = () => {
  // Pull the full company list and the current search filter text from Redux
  const { companies, searchCompanyByText } = useSelector(
    (store) => store.company
  );
  const navigate = useNavigate();

  // Local state: the currently visible (filtered) list of companies
  const [filterCompany, setFilterCompany] = useState(companies);

  // Local state for the company detail modal
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  /**
   * useEffect to filter the company list whenever the search text changes.
   *
   * Logic: If no search text is provided, all companies are shown.
   * Otherwise, filter by matching the company name against the search text (case-insensitive).
   */
  useEffect(() => {
    const filteredCompany =
      companies.length >= 0 &&
      companies.filter((company) => {
        if (!searchCompanyByText) {
          return true;
        }
        return company.name
          ?.toLowerCase()
          .includes(searchCompanyByText.toLowerCase());
      });
    setFilterCompany(filteredCompany);
  }, [companies, searchCompanyByText]);

  // Debug log to verify company data in development
  console.log("COMPANIES", companies);

  // Guard clause: wait for companies to load before rendering
  if (!companies) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <Table>
        <TableCaption>Your recent registered Companies</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-14">S.N.</TableHead>
            <TableHead>Logo</TableHead>
            <TableHead>Company Name</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {/* Show empty state message if no companies match the filter */}
          {filterCompany.length === 0 ? (
            <span>No Companies Added</span>
          ) : (
            filterCompany?.map((company, index) => (
              <TableRow key={company._id || company.id}>
                <TableCell className="text-gray-600 font-medium">{index + 1}</TableCell>

                {/* Clickable avatar/logo to open the company detail modal */}
                <TableCell>
                  <Avatar
                    className="cursor-pointer hover:ring-2 hover:ring-blue-600 transition-all"
                    onClick={() => {
                      setSelectedCompany(company);
                      setIsModalOpen(true);
                    }}
                  >
                    <AvatarImage
                      src={company.logo || "default-logo-url"}
                      alt={`${company.name} logo`}
                    />
                  </Avatar>
                </TableCell>

                <TableCell>{company.name}</TableCell>

                {/* Format ISO date string to show only the date part (YYYY-MM-DD) */}
                <TableCell>{company.createdAt.split("T")[0]}</TableCell>

                {/* Action popover menu with an Edit option */}
                <TableCell className="text-right cursor-pointer">
                  <Popover>
                    <PopoverTrigger>
                      <MoreHorizontal />
                    </PopoverTrigger>
                    <PopoverContent className="w-32">
                      <div
                        onClick={() => navigate(`/admin/companies/${company._id}`)}
                        className="flex items-center gap-2 w-fit cursor-pointer"
                      >
                        <Edit2 className="w-4" />
                        <span>Edit / Change Logo</span>
                      </div>
                    </PopoverContent>
                  </Popover>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {/* Modal that shows full company details when a logo is clicked */}
      <CompanyDetailModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        company={selectedCompany}
      />
    </div>
  );
};

export default CompaniesTable;
