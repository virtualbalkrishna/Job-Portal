import Navbar from "../components_lite/Navbar"
import { Label } from "../ui/label"
import { Input } from "../ui/input"
import React, { useState } from "react"
import { Button } from "../ui/button"
import { RadioGroup, RadioGroupItem } from "../ui/radio-group"
import { Link, useNavigate } from "react-router-dom"
import { USER_API_ENDPOINT } from "@/utils/data"
import axios from "axios"
import { toast } from "sonner"
import { useDispatch, useSelector } from "react-redux"
import { setLoading } from "../../redux/authSlice"
import { Loader2, Eye, EyeOff } from "lucide-react"

/**
 * Register Component
 *
 * What it does: Provides the user registration form for both students and recruiters.
 * Why it exists: Allows new users to create an account on the platform.
 *
 * Note: After successful registration, the user is redirected to /login to sign in.
 * Recruiter accounts require admin approval before they can post jobs.
 */
function Register() {
  // State to toggle password visibility (show/hide characters)
  const [showPassword, setShowPassword] = useState(false);

  /**
   * Form input state for all registration fields.
   * 'file' holds a File object for the optional profile photo.
   */
  const [inputs, setInputs] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "",           // Either 'student' or 'recruiter'
    phoneNumber: "",
    file: "",           // Optional profile picture
  });

  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Read the global loading state from Redux to control the submit button
  const { loading } = useSelector((state) => state.auth);

  /**
   * changeEventHandler
   *
   * Generic change handler for text/number inputs.
   * Also applies input sanitization:
   * - 'phoneNumber': strips all non-digit characters.
   * - 'fullName': strips all digit characters to prevent numbers in names.
   */
  const changeEventHandler = (e) => {
    let { name, value } = e.target;

    // Only allow numeric values for phone number
    if (name === 'phoneNumber') {
      value = value.replace(/\D/g, '');
    }

    // Only allow non-numeric characters for full name
    if (name === 'fullName') {
      value = value.replace(/\d/g, '');
    }

    setInputs({ ...inputs, [name]: value });
  }

  /**
   * ChangeFileHandler
   * Handles the profile photo file input.
   * Extracts the first selected file and stores the File object in state.
   */
  const ChangeFileHandler = (e) => {
    setInputs({ ...inputs, [e.target.name]: e.target.files[0] });
  }


  /**
   * submithandler
   *
   * What it does: Submits the registration form to the backend API.
   * Flow:
   * 1. Packages all form data into a FormData object (required because a file is included).
   * 2. Makes a POST request to the register endpoint.
   * 3. On success: redirects to /login.
   * 4. On failure: shows the server's error message.
   * 5. Always: resets the loading state.
   */
  const submithandler = async (e) => {
    e.preventDefault();

    if (!inputs.fullName || !inputs.email || !inputs.password || !inputs.role || !inputs.phoneNumber) {
      return toast.error("Please fill in all required fields.");
    }

    // Strict Email Format Validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(inputs.email.trim())) {
      return toast.error("Please enter a valid email address (e.g., name@example.com)");
    }

    if (inputs.phoneNumber.length < 7) {
      return toast.error("Please enter a valid phone number.");
    }

    // FormData is required to send the profile photo (binary file) along with text fields
    const formData = new FormData();
    formData.append("fullname", inputs.fullName.trim());
    formData.append("email", inputs.email.trim());
    formData.append("password", inputs.password);
    formData.append("role", inputs.role);
    formData.append("phoneNumber", inputs.phoneNumber.trim());
    // Only append the file if the user selected one (it's optional)
    if (inputs.file) {
      formData.append("file", inputs.file);
    }
    try {
      dispatch(setLoading(true));
      const res = await axios.post(`${USER_API_ENDPOINT}/register`, formData, {
        headers: {
          "Content-Type": "multipart/form-data"  // Required for file uploads
        },
        withCredentials: true
      });
      if (res.data.success) {
        if (res.data.devOtp || res.data.emailSent === false) {
          sessionStorage.setItem("verifyEmailDevOtp", res.data.devOtp || "");
          sessionStorage.setItem("verifyEmailEmailSent", String(res.data.emailSent));
        }
        navigate(`/verify-email?email=${encodeURIComponent(inputs.email.trim())}`, {
          state: { devOtp: res.data.devOtp || null, emailSent: res.data.emailSent },
        });
        toast.success(res.data.message);
      }
    } catch (error) {
      console.log(error);
      const errorMessage = error.response?.data?.message || "An unexpected error occurred. Please try again.";
      toast.error(errorMessage);
    } finally {
      dispatch(setLoading(false));
    }
  }

  return (
    <div>
      <Navbar />
      <div className="flex items-center justify-center max-w-7xl mx-auto px-4 py-8">
        <form onSubmit={submithandler} className="w-full sm:w-2/3 md:w-1/2 lg:w-1/3 border border-gray-200 rounded-[15px] p-6 sm:p-8 shadow-sm bg-white">
          <div className="mb-6">
            <h1 className="text-3xl font-extrabold text-center text-gray-900">Create Account</h1>
            <p className="text-gray-500 text-center mt-2">Please enter your details to sign up</p>
          </div>

          <div className="space-y-4">
            {/* Full Name input — digits are stripped by changeEventHandler */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">Fullname</Label>
              <Input type="text" value={inputs.fullName} name="fullName"
                onChange={changeEventHandler}
                placeholder="Balkrishna Thami"
                autoComplete="name"
                maxLength={30}
                className="h-11 rounded-lg border-gray-200 focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>

            {/* Email input */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">Email Address</Label>
              <Input type="email"
                value={inputs.email}
                name="email"
                onChange={changeEventHandler}
                placeholder="balkrishnathami739@gmail.com"
                autoComplete="email"
                className="h-11 rounded-lg border-gray-200 focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>

            {/* Password input with show/hide toggle */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">Password</Label>
              <div className="relative">
                <Input type={showPassword ? "text" : "password"}
                  value={inputs.password} name="password"
                  onChange={changeEventHandler}
                  placeholder="Password@123" autoComplete="new-password"
                  className="h-11 rounded-lg border-gray-200 focus:ring-2 focus:ring-blue-500 transition-all pr-10"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Phone number input — non-digit characters are stripped by changeEventHandler */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">Phone Number</Label>
              <Input type="text" value={inputs.phoneNumber} name="phoneNumber"
                onChange={changeEventHandler} placeholder="9800000000" autoComplete="tel"
                className="h-11 rounded-lg border-gray-200 focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>
          </div>

          <div className="my-6 space-y-4">
            {/* Role selection — Student or Recruiter */}
            <div>
              <Label className="text-sm font-semibold text-gray-700 mb-3 block">Account Type</Label>
              <RadioGroup className="flex items-center gap-6"
                value={inputs.role} onValueChange={(value) => setInputs({ ...inputs, role: value })}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="student" id="r1" className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 cursor-pointer" />
                  <Label htmlFor="r1" className="cursor-pointer font-medium text-gray-600">Student / Job Seeker</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="recruiter" id="r2" className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 cursor-pointer" />
                  <Label htmlFor="r2" className="cursor-pointer font-medium text-gray-600">Recruiter / Employer</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Optional profile photo upload — handled by ChangeFileHandler */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700 block">Profile Picture (Optional)</Label>
              <Input type="file" name="file" onChange={ChangeFileHandler}
                accept="image/*" className="cursor-pointer border-gray-200 focus:ring-2 focus:ring-blue-500 flex items-center h-11 p-1.5 file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-all"
              />
            </div>
          </div>

          {/* Submit button — shows spinner while API call is in progress */}
          {loading ? (
            <Button disabled className="w-full h-11 bg-blue-600 text-white rounded-lg flex items-center justify-center transition-all opacity-80">
              <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Registering...
            </Button>
          ) : (
            <Button type="submit" className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg shadow-blue-200 transition-all active:scale-95 cursor-pointer">
              Register
            </Button>
          )}

          {/* Link to login page for users who already have an account */}
          <div className="mt-8 text-center border-t border-gray-100 pt-6">
            <p className="text-gray-500 text-sm">
              Already have an account?{" "}
              <Link to="/login" className="text-blue-600 font-bold hover:underline ml-1">
                Sign In
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}
export default Register