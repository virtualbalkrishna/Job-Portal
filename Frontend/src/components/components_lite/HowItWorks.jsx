import React from "react";
import { Link } from "react-router-dom";
import { UserPlus, Search, Send, Building2, Briefcase, Users } from "lucide-react";
import { Button } from "../ui/button";
import BrandLogo from "./BrandLogo";

const studentSteps = [
  {
    icon: UserPlus,
    step: "01",
    title: "Create your account",
    text: "Register as a student with your profile and resume.",
  },
  {
    icon: Search,
    step: "02",
    title: "Search & filter jobs",
    text: "Browse categories, locations, and roles that fit you.",
  },
  {
    icon: Send,
    step: "03",
    title: "Apply in one click",
    text: "Hit apply and track your applications from your profile.",
  },
];

const recruiterSteps = [
  {
    icon: UserPlus,
    step: "01",
    title: "Join as recruiter",
    text: "Sign up with the recruiter role on Balay Job Portal.",
  },
  {
    icon: Building2,
    step: "02",
    title: "Add company & jobs",
    text: "Register your company and publish job openings.",
  },
  {
    icon: Users,
    step: "03",
    title: "Review applicants",
    text: "See who applied, shortlist, and update their status.",
  },
];

const StepCard = ({ icon: Icon, step, title, text }) => (
  <div className="flex flex-col items-center rounded-2xl border border-gray-100 bg-gray-50 p-4 text-center sm:p-5">
    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md">
      <Icon className="h-7 w-7" />
    </div>
    <span className="mt-4 text-xs font-bold uppercase tracking-widest text-blue-600">
      Step {step}
    </span>
    <h3 className="mt-2 text-base font-bold text-gray-900 sm:text-lg">{title}</h3>
    <p className="mt-2 text-sm leading-relaxed text-gray-600">{text}</p>
  </div>
);

const HowItWorks = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 py-16 text-white sm:py-20">
      <div className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-blue-500/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-violet-500/25 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="flex justify-center">
            <BrandLogo size="lg" animated linkToHome display="full" />
          </div>
          <p className="mt-4 text-sm font-semibold uppercase tracking-widest text-blue-200">
            Simple process
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
            How it works
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-blue-100/90">
            Search. Apply. Succeed. — follow these easy steps on Balay Job Portal
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2 lg:gap-10">
          {/* Students */}
          <div className="rounded-3xl bg-white p-6 text-gray-900 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100">
                <Briefcase className="h-6 w-6 text-blue-700" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">For job seekers</h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-3 sm:gap-3">
              {studentSteps.map((s) => (
                <StepCard key={s.title} {...s} />
              ))}
            </div>
            <Button
              asChild
              className="mt-8 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 sm:w-auto"
            >
              <Link to="/register">Start applying</Link>
            </Button>
          </div>

          {/* Recruiters */}
          <div className="rounded-3xl bg-white p-6 text-gray-900 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100">
                <Building2 className="h-6 w-6 text-indigo-700" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">For recruiters</h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-3 sm:gap-3">
              {recruiterSteps.map((s) => (
                <StepCard key={s.title} {...s} />
              ))}
            </div>
            <Button
              asChild
              variant="outline"
              className="mt-8 w-full rounded-xl border-indigo-300 text-indigo-700 hover:bg-indigo-50 sm:w-auto"
            >
              <Link to="/register">Post a job</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
