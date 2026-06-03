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
import { Loader2, Eye, EyeOff } from "lucide-react"


const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);

  const [inputs, setInputs] = useState({
    email: "",
    password: "",
    role: "",
  });
  const changeEventHandler = (e) => {
    setInputs({ ...inputs, [e.target.name]: e.target.value });

  }
  const ChangeFileHandler = (e) => {
    setInputs({ ...inputs, [e.target.name]: e.target.files[0] });
  }


  const submithandler = async (e) => {
    e.preventDefault();
    try {
      dispatch(setLoading(true));
      const res = await axios.post(`${USER_API_ENDPOINT}/login`, inputs, {
        headers: {
          "Content-Type": "application/json"
        },
        withCredentials: true
      });
      if (res.data.success) {
        dispatch(setUser(res.data.user));
        navigate("/");
        toast.success(res.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "An error occurred");
    } finally {
      dispatch(setLoading(false));
    }
    console.log(inputs);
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

          <div className="space-y-4">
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

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">Password</Label>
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

          <div className="my-6">
            <Label className="text-sm font-semibold text-gray-700 mb-3 block">Are you a Student or Recruiter?</Label>
            <RadioGroup className="flex items-center gap-6">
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
            </RadioGroup>
          </div>

          {loading ? (
            <Button disabled className="w-full h-11 bg-blue-600 text-white rounded-lg flex items-center justify-center transition-all opacity-80">
              <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Signing in...
            </Button>
          ) : (
            <Button type="submit" className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg shadow-blue-200 transition-all active:scale-95">
              Sign In
            </Button>
          )}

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
    </div>
  )
}
export default Login