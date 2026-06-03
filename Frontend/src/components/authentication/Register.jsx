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
function Register() {
const [showPassword, setShowPassword] = useState(false);
const [inputs,setInputs]=useState({
    fullName:"",
    email:"",
    password:"",
    role:"",
    phoneNumber:"",
    file:"",
});
const navigate = useNavigate();
const dispatch = useDispatch();
const { loading } = useSelector((state) => state.auth);

const changeEventHandler=(e)=>{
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
const ChangeFileHandler=(e)=>{
    setInputs({ ...inputs,[e.target.name]:e.target.files[0] });
}


const submithandler=async(e)=>{
    e.preventDefault();
    const formData=new FormData();
    formData.append("fullname",inputs.fullName);
    formData.append("email",inputs.email);
    formData.append("password",inputs.password);
    formData.append("role",inputs.role);
    formData.append("phoneNumber",inputs.phoneNumber);
    if(inputs.file){
        formData.append("file",inputs.file);
    }
    try{
      dispatch(setLoading(true));
      const res = await axios.post(`${USER_API_ENDPOINT}/register`,formData,{
        headers:{
            "Content-Type":"multipart/form-data"
        },
        withCredentials:true
      });
      if(res.data.success){
        navigate("/login");
        toast.success(res.data.message);
      }
    }catch(error){
        console.log(error);
        const errorMessage=error.response?.data?.message || "An unexpected error occurred. Please try again.";
        toast.error(errorMessage);
    }finally{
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
                <h1 className="text-3xl font-extrabold text-center text-gray-900">Create Account</h1>
                <p className="text-gray-500 text-center mt-2">Please enter your details to sign up</p>
              </div>
              
              <div className="space-y-4">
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
                
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700">Password</Label>
                  <div className="relative">
                    <Input type={showPassword ? "text" : "password"} 
                      value={inputs.password} name="password" 
                      onChange={changeEventHandler} 
                      placeholder="Admin@123" autoComplete="new-password"
                      className="h-11 rounded-lg border-gray-200 focus:ring-2 focus:ring-blue-500 transition-all pr-10"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} 
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700">Phone Number</Label>
                  <Input type="text" value={inputs.phoneNumber} name="phoneNumber" 
                    onChange={changeEventHandler} placeholder="9800000000" autoComplete="tel"
                    className="h-11 rounded-lg border-gray-200 focus:ring-2 focus:ring-blue-500 transition-all"
                  />
                </div>
              </div>

              <div className="my-6 space-y-4">
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-3 block">Are you a Student or Recruiter?</Label>
                  <RadioGroup className="flex items-center gap-6" 
                    value={inputs.role} onValueChange={(value) => setInputs({...inputs, role: value})}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="student" id="r1" className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 cursor-pointer" />
                      <Label htmlFor="r1" className="cursor-pointer font-medium text-gray-600">Student</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="recruiter" id="r2" className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 cursor-pointer" />
                      <Label htmlFor="r2" className="cursor-pointer font-medium text-gray-600">Recruiter</Label>
                    </div>
                  </RadioGroup>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 block">Profile Picture (Optional)</Label>
                  <Input type="file" name="file" onChange={ChangeFileHandler} 
                    accept="image/*" className="cursor-pointer border-gray-200 focus:ring-2 focus:ring-blue-500 flex items-center h-11 p-1.5 file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-all" 
                  />
                </div>
              </div>

              {loading ? (
                <Button disabled className="w-full h-11 bg-blue-600 text-white rounded-lg flex items-center justify-center transition-all opacity-80">
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Registering...
                </Button>
              ) : (
                <Button type="submit" className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg shadow-blue-200 transition-all active:scale-95 cursor-pointer">
                  Register
                </Button>
              )}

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