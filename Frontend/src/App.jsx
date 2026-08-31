// ui setup
import { useEffect } from 'react'
import Login from './components/authentication/Login'
import Register from './components/authentication/Register'
import { createBrowserRouter, RouterProvider, Outlet, useLocation, Navigate } from 'react-router-dom'
import Home from './components/components_lite/Home'
import PrivacyPolicy from './components/components_lite/PrivacyPolicy'
import TermsOfService from './components/components_lite/TermsOfService'
import CookiesSettings from './components/components_lite/CookiesSettings'
import Jobs from './components/components_lite/Jobs.jsx' // import jobs component
import SavedJobs from './components/components_lite/SavedJobs.jsx'
import Profile from './components/components_lite/Profile.jsx'
import Browse from './components/components_lite/Browse.jsx'
import Creator from './components/components_lite/Creator.jsx'
import Description from './components/components_lite/Description.jsx'
import Companies from "./components/admincomponent/Companies";
import CompanyCreate from "./components/admincomponent/CompanyCreate";
import CompanySetup from "./components/admincomponent/CompanySetup";
import AdminJobs from "./components/admincomponent/AdminJobs";
import PostJob from "./components/admincomponent/PostJob";
import EditJob from "./components/admincomponent/EditJob";
import Applicants from "./components/admincomponent/Applicants";
import RecruiterAnalysisPage from "./components/admincomponent/RecruiterAnalysisPage";
import RecruiterAnalysisList from "./components/admincomponent/RecruiterAnalysisList";
import ProtectedRoute from "./components/admincomponent/ProtectedRoute";
import GuestRoute from "./components/authentication/GuestRoute";
import LoginRequiredRoute from "./components/authentication/LoginRequiredRoute";
import AdminDashboard from "./components/admincomponent/AdminDashboard";
import ResumeBuilder from "./components/resumebuilder/ResumeBuilder";
import EditResume from "./components/resumebuilder/EditResume";
import ResumeAnalysisPage from "./components/resumeanalysis/ResumeAnalysisPage";
import AIJobFinder from "./components/student/AIJobFinder";
import VerifyEmail from "./components/authentication/VerifyEmail";
import ForgotPassword from "./components/authentication/ForgotPassword";
import ResetPassword from "./components/authentication/ResetPassword";
import BuyToken from "./components/components_lite/BuyToken";
import TokenHistory from "./components/components_lite/TokenHistory";
import TokenRequests from "./components/admincomponent/TokenRequests";
import axios from "axios";
import { USER_API_ENDPOINT } from "./utils/data";
import { useDispatch } from "react-redux";
import { setUser } from "./redux/authSlice";

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const Layout = () => {
  return (
    <>
      <ScrollToTop />
      <Outlet />
    </>
  );
};

const appRouter = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        path: "/",
        element: <Home />
      },
      {
        path: "/Home",
        element: <Navigate to="/" replace />
      },
      {
        path: "/login",
        element: (
          <GuestRoute>
            <Login />
          </GuestRoute>
        ),
      },
      {
        path: "/register",
        element: (
          <GuestRoute>
            <Register />
          </GuestRoute>
        ),
      },
      {
        path: "/verify-email",
        element: <VerifyEmail />,
      },
      {
        path: "/forgot-password",
        element: <ForgotPassword />,
      },
      {
        path: "/reset-password",
        element: <ResetPassword />,
      },
      {
        path: "/description/:id",
        element: <Description />,
      },
      {
        path: "/profile",
        element: <Profile />
      },
      {
        path: "/plans",
        element: (
          <LoginRequiredRoute>
            <BuyToken />
          </LoginRequiredRoute>
        ),
      },
      {
        path: "/token-history",
        element: (
          <LoginRequiredRoute>
            <TokenHistory />
          </LoginRequiredRoute>
        ),
      },
      {
        path: "/admin/token-requests",
        element: (
          <ProtectedRoute>
            <TokenRequests />
          </ProtectedRoute>
        ),
      },
      {
        path: "/privacy-policy",
        element: <PrivacyPolicy />
      },
      {
        path: "/terms-of-service",
        element: <TermsOfService />
      },
      {
        path: "/cookies-settings",
        element: <CookiesSettings />
      }, {
        path: "/jobs", // path create 
        element: <Jobs />
      },
      {
        path: "/saved",
        element: <SavedJobs />,
      },
      {
        path: "/Browse",
        element: <Browse />,
      },
      {
        path: "/Creator",
        element: <Creator />,
      },
      {
        path: "/resume-builder",
        element: (
          <LoginRequiredRoute>
            <ResumeBuilder />
          </LoginRequiredRoute>
        ),
      },
      {
        path: "/resume-builder/edit/:templateId",
        element: (
          <LoginRequiredRoute>
            <EditResume />
          </LoginRequiredRoute>
        ),
      },
      {
        path: "/resume-analysis",
        element: <ResumeAnalysisPage />,
      },
      {
        path: "/jobfinder",
        element: (
          <LoginRequiredRoute>
            <AIJobFinder />
          </LoginRequiredRoute>
        )
      },
      {
        path: "/about",
        element: <Navigate to="/Creator" replace />,
      },
      {
        path: "/admin/companies",
        element: (
          <ProtectedRoute>
            <Companies />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/companies/create",
        element: (
          <ProtectedRoute>
            <CompanyCreate />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/companies/:id",
        element: (
          <ProtectedRoute>
            <CompanySetup />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/jobs",
        element: (
          <ProtectedRoute>
            <AdminJobs />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/jobs/create",
        element: (
          <ProtectedRoute>
            <PostJob />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/jobs/:id/edit",
        element: (
          <ProtectedRoute>
            <EditJob />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/jobs/:id/applicants",
        element: (
          <ProtectedRoute>
            <Applicants />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/analysis",
        element: (
          <ProtectedRoute>
            <RecruiterAnalysisList />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/analysis/:applicationId",
        element: (
          <ProtectedRoute>
            <RecruiterAnalysisPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/dashboard",
        element: (
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        ),
      },
    ]
  }
])

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await axios.get(`${USER_API_ENDPOINT}/me`, {
          withCredentials: true,
        });
        if (res.data?.success) {
          dispatch(setUser(res.data.user));
        }
      } catch (error) {
        // Keep user null when token/cookie is invalid.
        console.log("Auth check failed:", error);
      }
    };

    checkAuth();
  }, [dispatch]);

  return (
    <div>
      <RouterProvider router={appRouter} />
    </div>
  )
}
export default App