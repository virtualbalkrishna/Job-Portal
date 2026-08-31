import React, { useState } from "react";
import Navbar from "../components_lite/Navbar";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";
import { COMPANY_API_ENDPOINT } from "@/utils/data";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { setSingleCompany } from "@/redux/companyslice";
import { setUser } from "@/redux/authSlice";
import TokenAlertModal from "../components_lite/TokenAlertModal";
import axios from "axios";

/**
 * CompanyCreate Component
 */
const CompanyCreate = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((store) => store.auth);
  
  // State to hold the new company's name entered by the user
  const [companyName, setCompanyName] = useState("");
  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleContinue = () => {
    if (!companyName.trim()) {
      toast.error("Company name is required");
      return;
    }
    setIsTokenModalOpen(true);
  };

  const registerNewCompany = async () => {
    setIsTokenModalOpen(false);
    setLoading(true);
    try {
      const res = await axios.post(
        `${COMPANY_API_ENDPOINT}/register`,
        { companyName },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );
      
      if (res?.data?.success) {
        // Update user state with new token balance
        if (res.data.user) {
          dispatch(setUser(res.data.user));
        }
        // Dispatch action to save the new company data in global state
        dispatch(setSingleCompany(res.data.company));
        toast.success(res.data.message);
        
        // Extract the newly generated MongoDB _id for the company and navigate to its setup page
        const companyId = res?.data?.company?._id;
        navigate(`/admin/companies/${companyId}`);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Failed to register company");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div>
      <Navbar />
      <div className="max-w-4xl mx-auto">
        <div className="my-10">
          <h1 className="font-bold text-2xl ">Company Name</h1>
          <p className="text-gray-600">Company Description</p>
        </div>
        <Label>Company Name</Label>
        <Input
          type="text"
          placeholder="Company Name"
          className="my-2"
          onChange={(e) => setCompanyName(e.target.value)}
        />

        <div className="flex items-center gap-2 my-10">
          <Button
            variant="outline"
            onClick={() => navigate("/admin/companies")}
          >
            Cancel
          </Button>
          <Button onClick={registerNewCompany}>Continue</Button>
        </div>
      </div>
    </div>
  );
};

export default CompanyCreate;
