import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { JOB_API_ENDPOINT } from "@/utils/data";
import { setAllAdminJobs } from "@/redux/jobSlice";

const useGetAllAdminJobs = () => {
  const dispatch = useDispatch();
  const location = useLocation();

  useEffect(() => {
    const fetchAdminJobs = async () => {
      try {
        const res = await axios.get(`${JOB_API_ENDPOINT}/getadminjobs`, {
          withCredentials: true,
        });
        if (res.data?.success) {
          dispatch(setAllAdminJobs(res.data.jobs || []));
        }
      } catch (error) {
        console.error("Failed to fetch admin jobs:", error);
      }
    };

    if (location.pathname.startsWith("/admin/jobs")) {
      fetchAdminJobs();
    }
  }, [dispatch, location.pathname]);
};

export default useGetAllAdminJobs;
