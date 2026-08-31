import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import Navbar from "./Navbar";
import Header from "./Header";
import HomeFeatures from "./HomeFeatures";
import Categories from "./Categories";
import Latestjobs from "./Latestjobs";
import HowItWorks from "./HowItWorks";
import HomeCTA from "./HomeCTA";
import HomeResumeBuilder from "./HomeResumeBuilder";
import HomeResumeAnalysis from "./HomeResumeAnalysis";
import Footer from "./Footer";
import useGetAllJobs from "@/hooks/useGetAllJobs";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const { loading, error } = useGetAllJobs();
  const jobs = useSelector((state) => state.job?.allJobs || []); // Access Redux state safely
  const { user } = useSelector((store) => store.auth);
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === "recruiter") {
      navigate("/admin/companies");
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Header />
      <HomeFeatures />
      <Categories />
      <Latestjobs jobs={jobs} />
      <HowItWorks />
      <HomeResumeBuilder />
      <HomeResumeAnalysis />
      <HomeCTA />
      {loading && jobs.length === 0 && (
        <p className="max-w-7xl mx-auto text-sm text-gray-500">Loading jobs...</p>
      )}
      {error && <p className="max-w-7xl mx-auto text-sm text-red-600">Error: {error}</p>}
      <Footer />
    </div>
  );
};

export default Home;
