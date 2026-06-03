import { useEffect } from "react";
import { useDispatch } from "react-redux";
import axios from "axios";
import { COMPANY_API_ENDPOINT } from "@/utils/data";
import { setSingleCompany } from "@/redux/companyslice";

const useGetCompanyById = (companyId) => {
  const dispatch = useDispatch();

  useEffect(() => {
    if (!companyId) return;

    const fetchCompanyById = async () => {
      try {
        const res = await axios.get(`${COMPANY_API_ENDPOINT}/get/${companyId}`, {
          withCredentials: true,
        });

        if (res.data?.success) {
          dispatch(setSingleCompany(res.data.company || {}));
        }
      } catch (error) {
        console.error("Failed to fetch company:", error);
      }
    };

    fetchCompanyById();
  }, [companyId, dispatch]);
};

export default useGetCompanyById;
