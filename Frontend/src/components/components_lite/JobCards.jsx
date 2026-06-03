import { Badge } from "../ui/badge";
import React from "react";
import { useNavigate } from "react-router-dom";
import { formatSalary } from "@/utils/salary";

const JobCards = ({ job }) => {
    const navigate = useNavigate();
    const jobId = job?._id;

    const goToDetail = () => {
        if (jobId) {
            navigate(`/description/${jobId}`);
        }
    };

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={goToDetail}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    goToDetail();
                }
            }}
            className="p-5 rounded-md shadow-xl bg-white border border-gray-100 cursor-pointer 
        hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
        >
            <div>
                <h1 className="font-bold text-lg">{job?.company?.name || "Company Name"}</h1>
                <p className="text-sm text-gray-600">{job?.location || "Nepal"}</p>
            </div>

            <div className="mt-4">
                <h1 className="font-bold text-lg my-2">{job?.title || "Job Title"}</h1>
                <p className="text-sm text-gray-600 line-clamp-3">
                    {job?.description || "Welcome to Balay Job Portal"}
                </p>
            </div>
            <div className="flex items-center gap-2 mt-4">
                <Badge className="text-blue-700 font-bold" variant="ghost">{job?.position || "10"} Positions</Badge>
                <Badge className="text-[#F83002] font-bold" variant="ghost">{job?.jobType || "Part Time"}</Badge>
                <Badge className="bg-purple-50 text-[#7209b7] font-semibold px-2.5 py-1 rounded-full" variant="ghost">
                    {formatSalary(job?.salary || "24")}
                </Badge>
            </div>
        </div>
    )
}

export default JobCards