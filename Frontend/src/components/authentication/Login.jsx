import Navbar from "../components_lite/Navbar"
import { Label } from "../ui/label"
import { Input } from "../ui/input"
import React, { useState } from "react"
import { Button } from "../ui/button"
import { RadioGroup } from "../ui/radio-group"
import { Link, useNavigate } from "react-router-dom"
import { getHomePathForUser } from "./GuestRoute"
import { USER_API_ENDPOINT } from "@/utils/data"
import axios from "axios"
import { toast } from "sonner"
import { useDispatch, useSelector } from "react-redux"
import { setLoading, setUser } from "../../redux/authSlice"
import { Loader2, Eye, EyeOff, ScanFace } from "lucide-react"
import WebcamCaptureModal from "../components_lite/WebcamCaptureModal"


/**
 * Login Component
 *
 * What it does: Renders the login form for both students and recruiters.
 * Why it exists: Authentication entry point for returning users. After a successful
 * login, the user is redirected to their appropriate dashboard based on their role.
 */
const Login = () => {
  // State to toggle password visibility (show/hide)
  const [showPassword, setShowPassword] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState("");
  const [isFaceScannerOpen, setIsFaceScannerOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Read the global 'loading' state from Redux to disable the button while signing in
  const { loading } = useSelector((state) => state.auth);

  /**
   * Form input state.
   * 'role' must be explicitly selected (student or recruiter) because the backend
   * uses it to find the correct user account.
   */
  const [inputs, setInputs] = useState({
    email: "",
    password: "",
    role: "",
  });

  /**
   * changeEventHandler
   * Generic change handler for text inputs.
   * Dynamically updates the correct field in state using the input's 'name' attribute.
   */
  const changeEventHandler = (e) => {
    setInputs({ ...inputs, [e.target.name]: e.target.value });
  }

  // Handler for file inputs (kept for consistency with Register, not used in Login)
  const ChangeFileHandler = (e) => {
    setInputs({ ...inputs, [e.target.name]: e.target.files[0] });
  }

  const handleFaceLoginTrigger = async () => {
    if (!inputs.email) {
      toast.error("Please enter your email address first.");
      return;
    }
    try {
      dispatch(setLoading(true));
      const res = await axios.post(`${USER_API_ENDPOINT}/facelock/status`, { email: inputs.email });
      if (res.data.success) {
        if (res.data.faceLockEnabled) {
          setIsFaceScannerOpen(true);
        } else {
          toast.error("Face Lock is not enabled for this email. Please log in with password first and enable it in your profile.");
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not check Face Lock status");
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleFaceCapture = async (base64Image) => {
    try {
      dispatch(setLoading(true));
      const res = await axios.post(`${USER_API_ENDPOINT}/facelock/login`, {
        email: inputs.email,
        faceScan: base64Image
      }, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true
      });

      if (res.data.success) {
        dispatch(setUser(res.data.user));
        toast.success(res.data.message);
        
        const role = res.data.user?.role;
        if (role === "recruiter" || role === "admin") {
          navigate("/admin/companies");
        } else {
          navigate("/");
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Face biometric matching failed");
    } finally {
      dispatch(setLoading(false));
    }
  };

  /**
   * submithandler
   *
   * What it does: Submits the login credentials to the backend API.
   */
  const submithandler = async (e) => {
    e.preventDefault();
    setUnverifiedEmail("");
    try {
      dispatch(setLoading(true));
      const res = await axios.post(`${USER_API_ENDPOINT}/login`, inputs, {
        headers: {
          "Content-Type": "application/json"
        },
        withCredentials: true  // Sends the session/JWT cookie with the request
      });
      if (res.data.success) {
        // Save the authenticated user object to the Redux store
        dispatch(setUser(res.data.user));

        // Role-based redirect after login
        const role = res.data.user?.role;
        if (role === "recruiter" || role === "admin") {
          navigate("/admin/companies");
        } else {
          navigate("/");
        }
        toast.success(res.data.message);
      }
    } catch (error) {
      console.log(error);
      const data = error.response?.data;
      if (data?.needsVerification) {
        const pendingEmail = data.email || inputs.email;
        setUnverifiedEmail(pendingEmail);
      }
      toast.error(data?.message || "An error occurred");
    } finally {
      dispatch(setLoading(false));
    }
  }

  return (
    <div>
      <Navbar></Navbar>
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)] w-full max-w-7xl mx-auto px-4 bg-gray-50/50">
        <form onSubmit={submithandler} className="w-full max-w-md bg-white rounded-2xl p-8 shadow-2xl border border-gray-100 my-10 transform transition-all hover:scale-[1.01]">
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-center text-gray-900">Welcome Back</h1>
            <p className="text-gray-500 text-center mt-2">Please enter your details to sign in</p>
          </div>

          {unverifiedEmail && (
            <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex flex-col gap-2 animate-pulse">
              <div className="flex items-center gap-2 font-bold">
                <span>⚠️ Verification Required</span>
              </div>
              <span>Your email address ({unverifiedEmail}) is not verified. Please verify your email to log in.</span>
              <button
                type="button"
                onClick={() => navigate(`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`, {
                  state: { sendNewOtp: true },
                })}
                className="mt-1 self-start font-bold text-amber-700 hover:text-amber-800 underline transition-colors cursor-pointer"
              >
                Verify Email Now →
              </button>
            </div>
          )}

          <div className="space-y-4">
            {/* Email Input */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">Email Address</Label>
              <Input
                type="email"
                value={inputs.email}
                name="email"
                onChange={changeEventHandler}
                placeholder="name@company.com"
                className="h-11 rounded-lg border-gray-200 focus:ring-2 focus:ring-blue-500 transition-all"
                autoComplete="email"
              />
            </div>

            {/* Password Input with show/hide toggle */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold text-gray-700">Password</Label>
                <Link to="/forgot-password" className="text-xs font-semibold text-blue-600 hover:underline transition-all">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={inputs.password}
                  name="password"
                  onChange={changeEventHandler}
                  placeholder="••••••••"
                  className="h-11 rounded-lg border-gray-200 focus:ring-2 focus:ring-blue-500 transition-all pr-10"
                  autoComplete="current-password"
                />
                {/* Toggle button to show or hide the password */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>

          {/* Role selection — required by the backend to authenticate the correct user type */}
          <div className="my-6">
            <Label className="text-sm font-semibold text-gray-700 mb-3 block">Are you a Student, Recruiter, or Admin?</Label>
            <div className="flex items-center gap-6">
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="student"
                  name="role"
                  value="student"
                  checked={inputs.role === "student"}
                  onChange={changeEventHandler}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 cursor-pointer"
                />
                <Label htmlFor="student" className="cursor-pointer font-medium text-gray-600">Student</Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="recruiter"
                  name="role"
                  value="recruiter"
                  checked={inputs.role === "recruiter"}
                  onChange={changeEventHandler}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 cursor-pointer"
                />
                <Label htmlFor="recruiter" className="cursor-pointer font-medium text-gray-600">Recruiter</Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="admin"
                  name="role"
                  value="admin"
                  checked={inputs.role === "admin"}
                  onChange={changeEventHandler}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 cursor-pointer"
                />
                <Label htmlFor="admin" className="cursor-pointer font-medium text-gray-600">Admin</Label>
              </div>
            </div>
          </div>

          {/* Submit Button — shows spinner while loading */}
          {loading ? (
            <Button disabled className="w-full h-11 bg-blue-600 text-white rounded-lg flex items-center justify-center transition-all opacity-80">
              <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Signing in...
            </Button>
          ) : (
            <>
              <Button type="submit" className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg shadow-blue-200 transition-all active:scale-95">
                Sign In
              </Button>
              <Button
                type="button"
                onClick={handleFaceLoginTrigger}
                variant="outline"
                className="w-full h-11 border-blue-600 text-blue-600 hover:bg-blue-50 font-bold rounded-lg transition-all flex items-center justify-center gap-2 mt-3 cursor-pointer"
              >
                <ScanFace className="h-4 w-4" /> Sign In with Face Lock
              </Button>
            </>
          )}

          {/* Link to the registration page for new users */}
          <div className="mt-8 text-center border-t border-gray-100 pt-6">
            <p className="text-gray-500 text-sm">
              Don't have an account?{" "}
              <Link to="/register" className="text-blue-600 font-bold hover:underline ml-1">
                Sign up for free
              </Link>
            </p>
          </div>
        </form>
      </div>

      <WebcamCaptureModal
        isOpen={isFaceScannerOpen}
        onClose={() => setIsFaceScannerOpen(false)}
        onCapture={handleFaceCapture}
        title="Biometric Face Unlock Scanner"
      />
    </div>
  )
}
export default Login