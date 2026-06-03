import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap, Building2 } from "lucide-react";
import { Button } from "../ui/button";

const HomeCTA = () => {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-white shadow-xl shadow-blue-300/30 sm:p-10">
          <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
          <GraduationCap className="h-10 w-10 text-blue-200" />
          <h3 className="relative mt-4 text-2xl font-extrabold">
            Looking for your next role?
          </h3>
          <p className="relative mt-3 text-blue-100">
            Create a free student account, upload your resume, and apply to jobs
            from companies across Nepal.
          </p>
          <Button
            asChild
            size="lg"
            className="relative mt-6 rounded-full bg-white text-blue-700 hover:bg-blue-50"
          >
            <Link to="/register">
              Join as student
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-gray-200 bg-white p-8 shadow-lg sm:p-10">
          <div className="pointer-events-none absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-indigo-100 blur-2xl" />
          <Building2 className="h-10 w-10 text-indigo-600" />
          <h3 className="relative mt-4 text-2xl font-extrabold text-gray-900">
            Hiring for your company?
          </h3>
          <p className="relative mt-3 text-gray-600">
            Register as a recruiter, add your company profile, post jobs, and
            manage applicants from your dashboard.
          </p>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="relative mt-6 rounded-full border-indigo-200 text-indigo-700 hover:bg-indigo-50"
          >
            <Link to="/register">
              Join as recruiter
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HomeCTA;
