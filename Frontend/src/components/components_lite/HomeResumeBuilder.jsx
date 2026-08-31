import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { FileText, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "../ui/button";
import ResumeTemplatePreview from "../resumebuilder/ResumeTemplatePreview";
import { resumeTemplates } from "@/utils/resumeTemplates";

const HomeResumeBuilder = () => {
  const { user } = useSelector((state) => state.auth);
  const previewTemplates = resumeTemplates.slice(0, 3);
  const builderLink = user ? "/resume-builder" : "/login";
  const builderLabel = user ? "Open Resume Builder" : "Login to use Resume Builder";

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-blue-50 py-16 sm:py-20">
      <div className="pointer-events-none absolute -left-20 top-10 h-64 w-64 rounded-full bg-indigo-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-64 w-64 rounded-full bg-blue-200/30 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-4 py-1.5 text-sm font-semibold text-indigo-700">
              <Sparkles className="h-4 w-4" />
              Free Resume Builder
            </div>
            <h2 className="mt-4 text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Build an{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                ATS-friendly resume
              </span>{" "}
              in minutes
            </h2>
            <p className="mt-4 max-w-lg text-gray-600 leading-relaxed">
              Choose from 10 professional MS Word templates designed to pass
              applicant tracking systems. Edit online, save your progress, and
              download a polished .docx ready to apply on Balay Job Portal.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-gray-700">
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">✓</span>
                10 ATS-optimized Word templates
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">✓</span>
                Click-to-edit — no design skills needed
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">✓</span>
                Save drafts & download as .docx
              </li>
            </ul>

            <Button
              asChild
              size="lg"
              className="mt-8 rounded-full bg-[#022bf8] px-8 hover:bg-[#0122cc]"
            >
              <Link to={builderLink}>
                <FileText className="mr-2 h-5 w-5" />
                {builderLabel}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {previewTemplates.map((template) => (
              <Link
                key={template.id}
                to={user ? `/resume-builder/edit/${template.id}` : "/login"}
                className="group transition-transform hover:-translate-y-1"
              >
                <ResumeTemplatePreview template={template} />
                <p className="mt-2 text-center text-xs font-semibold text-gray-700 group-hover:text-indigo-600">
                  {template.name}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeResumeBuilder;
