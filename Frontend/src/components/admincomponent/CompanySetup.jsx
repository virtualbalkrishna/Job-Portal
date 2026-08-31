import React, { useEffect, useState } from "react";
import Navbar from "../components_lite/Navbar.jsx";
import { Button } from "../ui/button.jsx";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Label } from "../ui/label.jsx";
import { Input } from "../ui/input.jsx";
import axios from "axios";
import { COMPANY_API_ENDPOINT } from "../../utils/data.js";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useSelector } from "react-redux";
import useGetCompanyById from "@/hooks/useGetCompanyById.jsx";

/**
 * CompanySetup Component
 * 
 * What it does: Provides a form for recruiters to update their company profile, including text details and a logo upload.
 * Why it exists: Allows recruiters to establish their company identity, which is displayed on their job postings.
 */
const CompanySetup = () => {
  const params = useParams();
  
  // Custom hook to fetch the company details from the server based on the ID in the URL, storing it in Redux
  useGetCompanyById(params.id);
  
  // Local state to manage form inputs
  const [input, setInput] = useState({
    name: "",
    description: "",
    website: "",
    location: "",
    mapUrl: "",
    file: null, // Holds the File object for the logo upload
  });
  
  // Retrieve the loaded company data from Redux
  const { singleCompany } = useSelector((store) => store.company);

  const [loading, setLoading] = useState(false);
  const [logoPreview, setLogoPreview] = useState("");
  const navigate = useNavigate();

  /**
   * Generic change handler for text inputs.
   * Dynamically updates the specific field in the state object based on the input's 'name' attribute.
   */
  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };

  /**
   * Change handler specifically for the file input (logo).
   * Extracts the first selected File object and stores it in state.
   */
  const changeFileHandler = (e) => {
    const file = e.target.files?.[0];
    setInput({ ...input, file });
  };

  /**
   * submitHandler
   * 
   * What it does: Submits the updated company details (including the file) to the backend.
   * Flow:
   * 1. Prevents default form submission.
   * 2. Packages data into a FormData object (required for file uploads).
   * 3. Makes a PUT request to update the company.
   * 4. Redirects back to the companies list on success.
   */
  const submitHandler = async (e) => {
    e.preventDefault();
    
    // FormData is required because we are sending a binary file (the logo) along with text fields
    const formData = new FormData();
    formData.append("name", input.name);
    formData.append("description", input.description);
    formData.append("website", input.website);
    formData.append("location", input.location);
    formData.append("mapUrl", input.mapUrl);
    if (input.file) {
      formData.append("file", input.file);
    }
    
    try {
      setLoading(true);
      const res = await axios.put(
        `${COMPANY_API_ENDPOINT}/update/${params.id}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data", // Tell the server to expect multipart form data
          },
          withCredentials: true,
        }
      );
      console.log(res); // Debugging API response

      // Assuming a successful response has a `message` property
      if (res.status === 200 && res.data.message) {
        toast.success(res.data.message);
        navigate("/admin/companies"); // Navigate back to the companies list
      } else {
        throw new Error("Unexpected API response.");
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "An unexpected error occurred.";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  /**
   * useEffect to populate form data once the company is fetched from Redux.
   * Runs whenever 'singleCompany' is updated.
   */
  useEffect(() => {
    setInput({
      name: singleCompany.name || "",
      description: singleCompany.description || "",
      website: singleCompany.website || "",
      location: singleCompany.location || "",
      mapUrl: singleCompany.mapUrl || "",
      file: null, // Don't pre-populate file input for security reasons
    });
  }, [singleCompany]);

  /**
   * useEffect to manage the logo preview UI.
   * If a new file is selected, it creates a temporary local URL to preview it.
   * Otherwise, it defaults to the existing logo URL from the database.
   */
  useEffect(() => {
    if (input.file instanceof File) {
      const objectUrl = URL.createObjectURL(input.file);
      setLogoPreview(objectUrl);
      
      // Cleanup function to release memory when the component unmounts or file changes
      return () => URL.revokeObjectURL(objectUrl);
    }
    setLogoPreview(singleCompany?.logo || "");
  }, [input.file, singleCompany]);

  return (
    <div>
      <Navbar />
      <div className="max-w-xl mx-auto my-10">
        <form onSubmit={submitHandler}>
          <div className="flex items-center gap-5 p-8">
            <Button
              type="button"
              onClick={() => navigate("/admin/companies")}
              variant="outline"
              className="flex items-center gap-2 text-gray-500 font-semibold"
            >
              <ArrowLeft />
              <span>Back</span>
            </Button>
            <h1 className="font-bold text-xl">Company Setup</h1>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Company Name</Label>
              <Input
                type="text"
                name="name"
                value={input.name}
                onChange={changeEventHandler}
              />
            </div>
            <div>
              <Label>Description</Label>
              <Input
                type="text"
                name="description"
                value={input.description}
                onChange={changeEventHandler}
              />
            </div>
            <div>
              <Label>Website</Label>
              <Input
                type="text"
                name="website"
                value={input.website}
                onChange={changeEventHandler}
              />
            </div>
            <div>
              <Label>Location</Label>
              <Input
                type="text"
                name="location"
                value={input.location}
                onChange={changeEventHandler}
              />
            </div>
            <div>
              <Label>Location Map URL</Label>
              <Input
                type="text"
                name="mapUrl"
                value={input.mapUrl}
                onChange={changeEventHandler}
                placeholder="e.g. https://share.google/..."
              />
            </div>
            <div>
              <Label>Logo</Label>
              {logoPreview ? (
                <div className="my-2">
                  <img
                    src={logoPreview}
                    alt="Company logo preview"
                    className="h-16 w-16 rounded-md border object-cover"
                  />
                </div>
              ) : null}
              <Input
                type="file"
                accept="image/*"
                onChange={changeFileHandler}
              />
              <p className="mt-1 text-xs text-gray-500">
                Select a new logo to replace the current one.
              </p>
            </div>
          </div>
          {loading ? (
            <Button className="w-full my-4">
              {" "}
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait{" "}
            </Button>
          ) : (
            <Button type="submit" className="w-full my-4">
              Update
            </Button>
          )}
        </form>
      </div>
    </div>
  );
};

export default CompanySetup;
