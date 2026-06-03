import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';

import { Button } from '../ui/button';

import { Avatar, AvatarImage, AvatarBadge } from '../ui/avatar';

import { User2, LogOut } from 'lucide-react';

import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useSelector, useDispatch } from 'react-redux';

import { setUser } from '../../redux/authSlice';

import { USER_API_ENDPOINT } from '@/utils/data';

import axios from 'axios';

import { toast } from 'sonner';
import BrandLogo from './BrandLogo';

function Navbar() {

  const { user } = useSelector((state) => state.auth);
  const userRole = user?.role?.toLowerCase();

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const pathname = location.pathname;

  const isCompaniesActive = pathname.startsWith("/admin/companies");
  const isJobsActive = pathname.startsWith("/admin/jobs");

  const isHomeActive = pathname === "/" || pathname === "/Home";
  const isBrowseActive = pathname.toLowerCase().startsWith("/browse");
  const isStudentJobsActive =
    pathname === "/jobs" || pathname.startsWith("/description");
  const isAboutActive = pathname.startsWith("/Creator");
  const isSavedActive = pathname.startsWith("/saved");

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

              <Popover>

                <PopoverTrigger asChild>

                  <Avatar className='cursor-pointer'>

                    <AvatarImage src={user?.profile?.profilePhoto || "N/A"} alt={user?.fullname} />

                    <AvatarBadge className="bg-green-600 dark:bg-green-800" />

                  </Avatar>

                </PopoverTrigger>

                <PopoverContent className="w-80 p-4">

                  <div className='flex items-start gap-4'>

                    <Avatar className='cursor-pointer'>

                      <AvatarImage src={user?.profile?.profilePhoto || "N/A"} alt={user?.fullname} />

                      <AvatarBadge className="bg-green-600 dark:bg-green-800" />

                    </Avatar>

                    <div className='space-y-1'>

                      <h3 className='text-lg font-medium'>{user?.fullname}</h3>

                      <p className='text-sm text-muted-foreground'>

                        {user?.profile?.bio || "No bio description available."}

                      </p>

                    </div>

                  </div>

                  <div className='flex flex-col my-2 text-gray-600'>

                    <Link to="/profile" className='flex items-center gap-2 cursor-pointer hover:text-[#022bf8]'>

                      <User2 className="size-4" />

                      <span className="text-sm font-medium">Profile</span>

                    </Link>

                    <button onClick={logoutHandler} className='flex items-center gap-2 cursor-pointer hover:text-red-600 mt-2 text-red-500'>

                      <LogOut className="size-4" />

                      <span className="text-sm font-medium">Logout</span>

                    </button>

                  </div>

                </PopoverContent>

              </Popover>

            )

          }

        </div>

      </div>

    </div>

  );

}



export default Navbar;