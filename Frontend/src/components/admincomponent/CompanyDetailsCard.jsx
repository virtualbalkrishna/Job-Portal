import React from "react";
import { Button } from "../ui/button";
import { ExternalLink } from "lucide-react";

const CompanyDetailsCard = ({ company, onViewEdit }) => {
  if (!company?._id && !company?.name) {
    return null;
  }

  return (
    <div className="col-span-2 mt-2 rounded-lg border border-blue-100 bg-blue-50/50 p-4">
      <div className="flex items-start gap-4">
        {company.logo ? (
          <img
            src={company.logo}
            alt={company.name}
            className="h-14 w-14 rounded-md border object-cover"
          />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-md border bg-white text-xs text-gray-500">
            No logo
          </div>
        )}
        <div className="flex-1 space-y-1 text-sm">
          <p className="font-semibold text-gray-900">{company.name || "N/A"}</p>
          <p className="text-gray-600">
            <span className="font-medium">Description:</span>{" "}
            {company.description || "N/A"}
          </p>
          <p className="text-gray-600">
            <span className="font-medium">Website:</span>{" "}
            {company.website ? (
              <a
                href={company.website.startsWith("http") ? company.website : `https://${company.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                {company.website}
              </a>
            ) : (
              "N/A"
            )}
          </p>
          <p className="text-gray-600">
            <span className="font-medium">Location:</span> {company.location || "N/A"}
          </p>
        </div>
      </div>
      {onViewEdit && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={onViewEdit}
        >
          <ExternalLink className="mr-2 h-4 w-4" />
          View / Edit Company
        </Button>
      )}
    </div>
  );
};

export default CompanyDetailsCard;
