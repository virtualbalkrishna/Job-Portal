import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Sparkles, Brain, Target, TrendingUp, ArrowRight } from "lucide-react";
import { Button } from "../ui/button";

const HomeResumeAnalysis = () => {
  const { user } = useSelector((store) => store.auth);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-violet-50 via-white to-indigo-50 py-16 sm:py-20">
      <div className="pointer-events-none absolute -left-20 top-10 h-64 w-64 rounded-full bg-violet-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-64 w-64 rounded-full bg-indigo-200/30 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-4 py-1.5 text-sm font-semibold text-violet-700">
              <Sparkles className="h-4 w-4" />
              AI-Powered Resume Analysis
            </div>
            <h2 className="mt-4 text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Get your{" "}
              <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                ATS score & career insights
              </span>{" "}
              in seconds
            </h2>
            <p className="mt-4 max-w-lg text-gray-600 leading-relaxed">
              Upload your resume and let AI analyze it against real job listings.
              Get a detailed ATS score, skill gap analysis, strengths,
              weaknesses, and personalized job recommendations.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-gray-700">
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-600">
                  <Brain className="h-3 w-3" />
                </span>
                AI-powered ATS scoring with 6-point breakdown
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-600">
                  <Target className="h-3 w-3" />
                </span>
                Skill gap analysis & missing skills detection
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-600">
                  <TrendingUp className="h-3 w-3" />
                </span>
                Personalized job matching with match %
              </li>
            </ul>

            <Button
              asChild
              size="lg"
              className="mt-8 rounded-full bg-violet-600 px-8 hover:bg-violet-700"
            >
              <Link to={user ? "/resume-analysis" : "/login"}>
                <Sparkles className="mr-2 h-5 w-5" />
                {user ? "Analyze Your Resume" : "Login to Get Started"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="relative">
            <div className="rounded-2xl border border-violet-200 bg-white p-8 shadow-lg">
              <div className="mb-6 flex items-center justify-center">
                <div className="relative flex h-32 w-32 items-center justify-center">
                  <svg className="absolute inset-0 h-32 w-32 -rotate-90">
                    <circle cx="64" cy="64" r="56" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                    <circle
                      cx="64" cy="64" r="56" fill="none" stroke="#8b5cf6" strokeWidth="8"
                      strokeLinecap="round" strokeDasharray="351.86" strokeDashoffset="105.56"
                    />
                  </svg>
                  <div className="text-center">
                    <span className="block text-3xl font-bold text-violet-600">70</span>
                    <span className="text-xs text-gray-400">ATS Score</span>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">Formatting</span>
                    <span className="font-medium text-gray-800">85%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-gray-200"><div className="h-1.5 w-[85%] rounded-full bg-violet-500" /></div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">Skills</span>
                    <span className="font-medium text-gray-800">65%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-gray-200"><div className="h-1.5 w-[65%] rounded-full bg-indigo-500" /></div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">Experience</span>
                    <span className="font-medium text-gray-800">72%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-gray-200"><div className="h-1.5 w-[72%] rounded-full bg-emerald-500" /></div>
                </div>
              </div>
              <div className="mt-4 rounded-lg bg-violet-50 p-3 text-center text-xs text-violet-700">
                Sample preview — upload your resume to get real results
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeResumeAnalysis;
