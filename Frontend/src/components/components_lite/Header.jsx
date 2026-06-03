import React, { useState } from "react";
import { Button } from "../ui/button";
import { Search, Sparkles, Briefcase, Building2, Users, ArrowRight } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { setSearchedQuery } from "@/redux/jobSlice";
import BrandLogo from "./BrandLogo";

function Header() {
  const [query, setQuery] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const jobCount = useSelector((state) => state.job?.allJobs?.length ?? 0);

  const searchjobHandler = (e) => {
    e.preventDefault();
    if (query.trim()) {
      dispatch(setSearchedQuery(query));
      navigate("/browse");
    } else {
      navigate("/jobs");
    }
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-32 h-80 w-80 rounded-full bg-indigo-400/25 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-48 w-48 rounded-full bg-violet-300/20 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-20 lg:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-8">
          {/* Left — copy & search */}
          <div className="text-center lg:text-left">
            <span className="mx-auto inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/80 px-4 py-1.5 text-sm font-semibold text-blue-700 shadow-sm backdrop-blur-sm lg:mx-0">
              <Sparkles className="h-4 w-4 text-blue-600" />
              Nepal&apos;s trusted job hunt platform
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-[3.25rem]">
              Search, apply &amp; land your{" "}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
                dream job
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-lg text-gray-600 lg:mx-0">
              Discover opportunities from top companies across Nepal. Balay Job
              Portal helps students and professionals find the right role faster.
            </p>

            {/* Search */}
            <form
              onSubmit={searchjobHandler}
              className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row lg:mx-0"
            >
              <div className="flex flex-1 items-center gap-2 rounded-2xl border border-blue-200/80 bg-white/90 px-4 py-2 shadow-lg shadow-blue-200/30 backdrop-blur-sm focus-within:ring-2 focus-within:ring-blue-500/40">
                <Search className="h-5 w-5 shrink-0 text-blue-600" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Job title, skill, or company..."
                  className="w-full border-none bg-transparent py-2.5 text-gray-800 outline-none placeholder:text-gray-400"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="h-auto rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6 font-semibold shadow-lg shadow-blue-500/30 hover:from-blue-700 hover:to-indigo-700"
              >
                Search Jobs
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>

            {/* Quick actions */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Button
                type="button"
                variant="outline"
                className="rounded-full border-blue-200 bg-white/80 hover:bg-blue-50"
                onClick={() => navigate("/jobs")}
              >
                Browse all jobs
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="rounded-full text-blue-700 hover:bg-blue-50"
                onClick={() => navigate("/register")}
              >
                Create account
              </Button>
            </div>

            {/* Stats */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-blue-100/80 pt-8">
              <div className="rounded-xl bg-white/60 p-3 shadow-sm backdrop-blur-sm">
                <Briefcase className="mx-auto h-5 w-5 text-blue-600 lg:mx-0" />
                <p className="mt-2 text-xl font-bold text-gray-900">
                  {jobCount > 0 ? `${jobCount}+` : "100+"}
                </p>
                <p className="text-xs font-medium text-gray-500">Live jobs</p>
              </div>
              <div className="rounded-xl bg-white/60 p-3 shadow-sm backdrop-blur-sm">
                <Building2 className="mx-auto h-5 w-5 text-indigo-600 lg:mx-0" />
                <p className="mt-2 text-xl font-bold text-gray-900">50+</p>
                <p className="text-xs font-medium text-gray-500">Companies</p>
              </div>
              <div className="rounded-xl bg-white/60 p-3 shadow-sm backdrop-blur-sm">
                <Users className="mx-auto h-5 w-5 text-violet-600 lg:mx-0" />
                <p className="mt-2 text-xl font-bold text-gray-900">1K+</p>
                <p className="text-xs font-medium text-gray-500">Job seekers</p>
              </div>
            </div>
          </div>

          {/* Right — circular logo showcase */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute inset-4 rounded-3xl bg-gradient-to-br from-blue-400/25 to-violet-400/25 blur-2xl" />
            <div className="relative flex flex-col items-center overflow-hidden rounded-3xl border border-white/70 bg-gradient-to-br from-blue-50/90 via-white to-indigo-100/90 px-6 py-10 shadow-2xl shadow-blue-300/40 backdrop-blur-sm sm:px-8 sm:py-12">
              <BrandLogo size="xl" animated linkToHome display="full" />
              {/* Floating card */}
              <div className="absolute -bottom-4 left-4 right-4 rounded-2xl border border-white/80 bg-white/95 p-4 shadow-xl backdrop-blur-sm sm:left-6 sm:right-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-md">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="truncate text-sm font-bold text-gray-900">
                      New roles posted daily
                    </p>
                    <p className="text-xs text-gray-500">
                      Remote, full-time &amp; part-time
                    </p>
                  </div>
                  <Link
                    to="/jobs"
                    className="shrink-0 rounded-full bg-blue-600 p-2 text-white transition hover:bg-blue-700"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Header;
