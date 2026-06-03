import React, { useEffect, useState } from "react";
import { Badge } from "../ui/badge";
import axios from "axios";
import { APPLICATION_API_ENDPOINT } from "@/utils/data";
import { useDispatch, useSelector } from "react-redux";
import { setAllAppliedJobs } from "@/redux/jobSlice";

const getStatusLabel = (status) => {
  if (status === "accepted") return "Selected";
  if (status === "rejected") return "Rejected";
  return "Pending";
};

const getStatusClass = (status) => {
  if (status === "accepted") return "bg-green-100 text-green-700 hover:bg-green-200";
  if (status === "rejected") return "bg-red-100 text-red-700 hover:bg-red-200";
  return "bg-gray-100 text-gray-700 hover:bg-gray-200";
};

export default function AppliedJobTable() {
  const dispatch = useDispatch();
  const { allAppliedJobs } = useSelector((store) => store.job);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAppliedJobs = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${APPLICATION_API_ENDPOINT}/get`, {
          withCredentials: true,
        });
        if (res.data?.success) {
          dispatch(setAllAppliedJobs(res.data.applications || []));
        }
      } catch (error) {
        dispatch(setAllAppliedJobs([]));
      } finally {
        setLoading(false);
      }
    };

    fetchAppliedJobs();
  }, [dispatch]);

  return (
    <div className="overflow-x-auto mt-4">
      <table className="w-full text-sm text-left text-blue-500 shadow-sm border border-blue-100 rounded-lg overflow-hidden">
        <thead className="text-xs text-blue-500 uppercase bg-gray-50 border-b border-gray-200">
          <tr>
            <th scope="col" className="px-4 py-4 font-semibold text-gray-900 w-14">
              S.N.
            </th>
            <th scope="col" className="px-6 py-4 font-semibold text-gray-900">
              Date
            </th>
            <th scope="col" className="px-6 py-4 font-semibold text-blue-500">
              Job Role
            </th>
            <th scope="col" className="px-6 py-4 font-semibold text-gray-900">
              Company
            </th>
            <th scope="col" className="px-6 py-4 font-semibold text-gray-900 text-right">
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr className="bg-white border-b">
              <td className="px-6 py-4 text-center text-gray-500" colSpan={5}>
                Loading applied jobs...
              </td>
            </tr>
          ) : allAppliedJobs.length > 0 ? (
            allAppliedJobs.map((item, index) => (
              <tr key={item._id} className="bg-white border-b hover:bg-gray-50 transition-colors">
                <td className="px-4 py-4 text-gray-600 font-medium">{index + 1}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {item?.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A"}
                </td>
                <td className="px-6 py-4 font-medium text-gray-900">{item?.job?.title || "N/A"}</td>
                <td className="px-6 py-4">{item?.job?.company?.name || "N/A"}</td>
                <td className="px-6 py-4 text-right">
                  <Badge
                    className={`px-3 py-1 text-xs font-semibold rounded-full shadow-none ${getStatusClass(
                      item?.status
                    )}`}
                  >
                    {getStatusLabel(item?.status)}
                  </Badge>
                </td>
              </tr>
            ))
          ) : (
            <tr className="bg-white border-b">
              <td className="px-6 py-4 text-center text-gray-500" colSpan={5}>
                No applied jobs found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
