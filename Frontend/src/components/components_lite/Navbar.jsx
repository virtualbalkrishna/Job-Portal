import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';

import { Button } from '../ui/button';

import { Avatar, AvatarImage, AvatarBadge } from '../ui/avatar';

import { User2, LogOut, Coins, CreditCard, History, Settings } from 'lucide-react';

import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useSelector, useDispatch } from 'react-redux';

import { setUser } from '../../redux/authSlice';

import { USER_API_ENDPOINT } from '@/utils/data';

import axios from 'axios';

import { toast } from 'sonner';
import BrandLogo from './BrandLogo';
import React, { useState, useEffect } from 'react';

function Navbar() {

  const { user } = useSelector((state) => state.auth);
  const userRole = user?.role?.toLowerCase();

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [profiles, setProfiles] = useState({ linkedin: "", github: "", portfolio: "" });

  const pathname = location.pathname;

  const isCompaniesActive = pathname.startsWith("/admin/companies");
  const isJobsActive = pathname.startsWith("/admin/jobs");
  const isAnalysisActive = pathname.startsWith("/admin/analysis");
  const isTokenRequestsActive = pathname.startsWith("/admin/token-requests");

  const isHomeActive = pathname === "/" || pathname === "/Home";
  const isBrowseActive = pathname.toLowerCase().startsWith("/browse");
  const isStudentJobsActive =
    pathname === "/jobs" || pathname.startsWith("/description");
  const isAboutActive = pathname.startsWith("/Creator");
  const isSavedActive = pathname.startsWith("/saved");
  const isResumeBuilderActive = pathname.startsWith("/resume-builder");
  const isResumeAnalysisActive = pathname.startsWith("/resume-analysis");
  const isAdminDashboardActive = pathname.startsWith("/admin/dashboard");

  const navLinkClass = (active) =>
    active
      ? "font-bold text-[#022bf8]"
      : "text-gray-600 hover:text-[#022bf8] transition-colors duration-200";



  const logoutHandler = async () => {

    try {

      const res = await axios.get(`${USER_API_ENDPOINT}/logout`, {

        withCredentials: true

      });

      if (res.data.success) {

        dispatch(setUser(null));

        navigate("/");

        toast.success(res.data.message);

      }

    } catch (error) {

      console.log(error);

      toast.error(error.response?.data?.message || "Logout failed");

    }

  };

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const res = await axios.get(`${USER_API_ENDPOINT}/jobfinder/profiles`, { withCredentials: true });
        if (res.data.success) setProfiles(res.data.profiles || {});
      } catch (e) {
        // ignore
      }
    };
    if (user) fetchProfiles();
  }, [user]);



  return (

    <div className='bg-white'>

      <div className='flex items-center justify-between w-full max-w-7xl mx-auto h-16 px-4 sm:px-8'>

        <Link to="/" className="flex items-center gap-2 sm:gap-3">
          <BrandLogo size="sm" animated />
          <span className="hidden text-xl font-bold text-gray-900 sm:inline">
            Balay Job <span className="text-[#022bf8]">Portal</span>
          </span>
        </Link>

        <div className="flex items-center gap-10">

          <ul className="flex font-medium items-center gap-6">

            {user && userRole === "recruiter" ? (

              <>

                <li>

                  <Link
                    to={"/admin/companies"}
                    className={navLinkClass(isCompaniesActive)}
                  >
                    Companies
                  </Link>

                </li>

                <li>

                  <Link
                    to={"/admin/jobs"}
                    className={navLinkClass(isJobsActive)}
                  >
                    Jobs
                  </Link>

                </li>

                <li>

                  <Link
                    to={"/admin/analysis"}
                    className={navLinkClass(isAnalysisActive)}
                  >
                    AI Analysis
                  </Link>

                </li>

              </>

            ) : user && userRole === "admin" ? (

              <>
                <li>
                  <Link
                    to={"/admin/dashboard"}
                    className={navLinkClass(isAdminDashboardActive)}
                  >
                    Admin Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    to={"/admin/token-requests"}
                    className={navLinkClass(isTokenRequestsActive)}
                  >
                    Token Requests
                  </Link>
                </li>
              </>

            ) : (

              <>

                <li>

                  {" "}

                  <Link to={"/"} className={navLinkClass(isHomeActive)}>
                    Home
                  </Link>

                </li>

                <li>

                  <Link to={"/Browse"} className={navLinkClass(isBrowseActive)}>
                    Browse
                  </Link>

                </li>

                <li>

                  <Link to={"/jobs"} className={navLinkClass(isStudentJobsActive)}>
                    Jobs
                  </Link>

                </li>

                {user && userRole === "student" && (
                  <li>
                    <Link to={"/saved"} className={navLinkClass(isSavedActive)}>
                      Saved
                    </Link>
                  </li>
                )}

                {user && (
                  <li>
                    <Link to={"/resume-builder"} className={navLinkClass(isResumeBuilderActive)}>
                      Resume
                    </Link>
                  </li>
                )}

                {user && (
                  <li>
                    <Link to={"/resume-analysis"} className={navLinkClass(isResumeAnalysisActive)}>
                      AI Analyze
                    </Link>
                  </li>
                )}

                <li>
                  <Link to={"/jobfinder"} className={navLinkClass(pathname.startsWith("/jobfinder"))}>
                    Job Bot AI
                  </Link>
                </li>

                <li>

                  <Link to={"/Creator"} className={navLinkClass(isAboutActive)}>
                    About
                  </Link>

                </li>

              </>

            )}

          </ul>

          {

            !user ? (

              <div className='flex items-center gap-2'>

                <Link to="/login"><Button variant="outline">Login</Button></Link>

                <Link to="/register"><Button className="bg-[#022bf8] hover:bg-[#0122cc] text-white" >Register</Button></Link>

              </div>

            ) : (

              <div className="flex items-center gap-3">
                {(userRole === "student" || userRole === "recruiter") && (
                  <Link
                    to="/token-history"
                    className="flex items-center gap-1.5 bg-blue-50 text-[#022bf8] px-3 py-1.5 rounded-full text-xs font-bold border border-blue-150 hover:bg-blue-100 transition-colors"
                  >
                    <Coins className="h-3.5 w-3.5" />
                    <span>{user.tokens ?? 0} Tokens</span>
                  </Link>
                )}

                <Popover>

                <PopoverTrigger asChild>

                  <Avatar className='cursor-pointer'>

                    <AvatarImage src={user?.profile?.profilePhoto || "N/A"} alt={user?.fullname} />

                    <AvatarBadge className="bg-green-600 dark:bg-green-800" />

                  </Avatar>

                </PopoverTrigger>

                <PopoverContent className="w-80 p-4">

                  <Link to="/profile" className='flex items-start gap-4 hover:bg-gray-50 p-1.5 rounded-xl transition-colors cursor-pointer group'>

                    <Avatar className='cursor-pointer group-hover:ring-2 group-hover:ring-[#022bf8] transition-all'>

                      <AvatarImage src={user?.profile?.profilePhoto || "N/A"} alt={user?.fullname} />

                      <AvatarBadge className="bg-green-600 dark:bg-green-800" />

                    </Avatar>

                    <div className='space-y-1'>

                      <h3 className='text-lg font-semibold text-gray-900 group-hover:text-[#022bf8] transition-colors'>{user?.fullname}</h3>

                      <p className='text-xs text-muted-foreground line-clamp-2'>

                        {user?.profile?.bio || "No bio description available."}

                      </p>

                    </div>

                  </Link>

                  <div className="mt-3 border-t border-gray-100 pt-3">
                    <Link to="/profile" className='flex items-center gap-2 cursor-pointer text-gray-700 hover:text-[#022bf8] font-semibold transition-colors py-1'>
                      <User2 className="size-4 text-[#022bf8]" />
                      <span className="text-sm">View Profile &amp; Security</span>
                    </Link>
                  </div>

                  <div className="mt-3 border-t border-gray-100 pt-3">
                      <h4 className="text-sm font-medium text-gray-700">Job Bot AI</h4>
                      <div className="mt-2 flex flex-col gap-1">
                        <Link to="/jobfinder" className="text-sm text-gray-700 hover:underline">Open Job Bot AI</Link>
                        <a target="_blank" rel="noreferrer" href={`https://www.seek.com.au/jobs?keywords=${encodeURIComponent('')}`} className="text-sm text-gray-700 hover:underline">Search on SEEK</a>
                        {profiles?.linkedin ? (
                          <a href={profiles.linkedin} target="_blank" rel="noreferrer" className="text-sm text-blue-700 hover:underline">Open LinkedIn</a>
                        ) : (
                          <Link to="/jobfinder" className="text-sm text-gray-500 hover:text-gray-700">Add LinkedIn</Link>
                        )}
                      </div>
                    </div>

                    {(userRole === "student" || userRole === "recruiter") && (
                      <>
                        <Link to="/plans" className='flex items-center gap-2 cursor-pointer hover:text-[#022bf8] transition-colors'>

                          <Coins className="size-4" />

                          <span className="text-sm font-medium">Buy Tokens</span>

                        </Link>

                        <Link to="/token-history" className='flex items-center gap-2 cursor-pointer hover:text-[#022bf8] transition-colors'>

                          <History className="size-4" />

                          <span className="text-sm font-medium">Token History</span>

                        </Link>
                      </>
                    )}

                     {userRole === "admin" && (
                      <Link to="/admin/dashboard" className='flex items-center gap-2 cursor-pointer hover:text-[#022bf8] transition-colors'>
                        <Settings className="size-4" />
                        <span className="text-sm font-medium">Admin Control Panel</span>
                      </Link>
                    )}

                    {userRole === "admin" && (
                      <Link to="/admin/token-requests" className='flex items-center gap-2 cursor-pointer hover:text-[#022bf8] transition-colors'>

                        <CreditCard className="size-4" />

                        <span className="text-sm font-medium">Token Requests</span>

                      </Link>
                    )}


                    <button onClick={logoutHandler} className='flex items-center gap-2 cursor-pointer hover:text-red-600 text-red-500 transition-colors border-t border-gray-100 pt-2 w-full text-left'>

                      <LogOut className="size-4" />

                      <span className="text-sm font-medium">Logout</span>

                    </button>

                </PopoverContent>

              </Popover>
            </div>

            )

          }

        </div>

      </div>

    </div>

  );

}



export default Navbar;
