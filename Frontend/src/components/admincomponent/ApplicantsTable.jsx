import React, { useMemo, useState } from "react";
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
import { MoreHorizontal } from "lucide-react";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import axios from "axios";
import { APPLICATION_API_ENDPOINT } from "@/utils/data";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import ApplicantDetailModal from "./ApplicantDetailModal";
import { downloadResume } from "@/utils/downloadResume";

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
};

const shortlistingStatus = [
  { label: "Pending", value: "pending" },
  { label: "Selected", value: "accepted" },
  { label: "Rejected", value: "rejected" },
];

const getStatusBadgeClass = (status) => {
  if (status === "accepted") return "bg-green-100 text-green-700";
  if (status === "rejected") return "bg-red-100 text-red-700";
  return "bg-gray-100 text-gray-700";
};

const ApplicantsTable = () => {
  const { applicants } = useSelector((store) => store.application);
  const [statusByApplicationId, setStatusByApplicationId] = useState({});

  // ── Modal state ──────────────────────────────────────────────────────────
  const [modalData, setModalData] = useState(null); // { applicant, status, appliedDate }

  const applications = useMemo(
    () => applicants?.applications || [],
    [applicants?.applications]
  );

  const statusHandler = async (status, id) => {
    try {
      axios.defaults.withCredentials = true;
      const res = await axios.post(
        `${APPLICATION_API_ENDPOINT}/status/${id}/update`,
        { status }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        setStatusByApplicationId((prev) => ({ ...prev, [id]: status }));
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update status");
    }
  };

  const openModal = (item, status) => {
    setModalData({
      applicant: {
        ...item.applicant,
        appliedDate: item?.createdAt?.split("T")[0] || "N/A",
      },
      status,
    });
  };

  return (
    <div>
      {/* ── Applicant Detail Modal ─────────────────────────────────── */}
      {modalData && (
        <ApplicantDetailModal
          open={!!modalData}
          onClose={() => setModalData(null)}
          applicant={modalData.applicant}
          status={modalData.status}
        />
      )}

      <Table>
        <TableCaption>A list of your recent applied user</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-14">S.N.</TableHead>
            <TableHead>FullName</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Resume</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {applications.length > 0 ? (
            applications.map((item, index) => {
              const status =
                statusByApplicationId[item._id] || item?.status || "pending";
              const statusLabel =
                status === "accepted"
                  ? "Selected"
                  : status === "rejected"
                  ? "Rejected"
                  : "Pending";

              return (
                <TableRow key={item._id}>
                  <TableCell className="text-gray-600 font-medium">
                    {index + 1}
                  </TableCell>

                  {/* ── Name + clickable avatar ───────────────────── */}
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar
                        className="h-9 w-9 cursor-pointer ring-2 ring-transparent hover:ring-indigo-400 transition-all duration-200"
                        onClick={() => openModal(item, status)}
                        title="Click to view full profile"
                      >
                        <AvatarImage
                          src={item?.applicant?.profile?.profilePhoto}
                          alt={item?.applicant?.fullname || "Applicant"}
                        />
                        <AvatarFallback className="bg-blue-100 text-blue-700 text-xs font-semibold">
                          {getInitials(item?.applicant?.fullname)}
                        </AvatarFallback>
                      </Avatar>
                      <span
                        className="font-medium text-gray-900 cursor-pointer hover:text-indigo-600 transition-colors duration-150"
                        onClick={() => openModal(item, status)}
                        title="Click to view full profile"
                      >
                        {item?.applicant?.fullname || "N/A"}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>{item?.applicant?.email}</TableCell>
                  <TableCell>{item?.applicant?.phoneNumber}</TableCell>

                  <TableCell>
                    {item.applicant?.profile?.resume ? (
                      <div className="flex items-center gap-2">
                        {/* View — opens PDF in new tab */}
                        <a
                          className="text-blue-600 cursor-pointer hover:underline"
                          href={item?.applicant?.profile?.resume}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View
                        </a>
                        {/* Download — fetch+blob bypasses cross-origin restriction */}
                        <button
                          className="text-blue-600 cursor-pointer hover:underline bg-transparent border-0 p-0 font-inherit"
                          onClick={() =>
                            downloadResume(
                              item?.applicant?.profile?.resume,
                              item?.applicant?.profile?.resumeOriginalName || `${item?.applicant?.fullname}_Resume.pdf`
                            )
                          }
                        >
                          Download
                        </button>
                      </div>
                    ) : (
                      <span>NA</span>
                    )}
                  </TableCell>

                  <TableCell>{item?.createdAt?.split("T")[0] || "N/A"}</TableCell>

                  <TableCell>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${getStatusBadgeClass(
                        status
                      )}`}
                    >
                      {statusLabel}
                    </span>
                  </TableCell>

                  <TableCell className="text-right cursor-pointer">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button type="button" variant="ghost" size="icon-sm">
                          <MoreHorizontal />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-32">
                        {shortlistingStatus.map((statusOption, idx) => (
                          <div
                            onClick={() =>
                              statusHandler(statusOption.value, item?._id)
                            }
                            key={idx}
                            className="flex w-fit items-center my-2 cursor-pointer"
                          >
                            <input
                              type="radio"
                              name={`shortlistingStatus-${item?._id}`}
                              value={statusOption.value}
                              checked={statusOption.value === status}
                              readOnly
                            />{" "}
                            {statusOption.label}
                          </div>
                        ))}
                      </PopoverContent>
                    </Popover>
                  </TableCell>
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell colSpan={8} className="text-center text-gray-500">
                No applicants found for this job yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default ApplicantsTable;
