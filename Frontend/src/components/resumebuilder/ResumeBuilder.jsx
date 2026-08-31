import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Trash2 } from "lucide-react";
import Navbar from "../components_lite/Navbar";
import Footer from "../components_lite/Footer";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import ResumeTemplatePreview from "./ResumeTemplatePreview";
import {
  resumeTemplates,
  TEMPLATE_CATEGORIES,
} from "@/utils/resumeTemplates";
import { getSavedResumes, deleteResume } from "@/utils/resumeStorage";
import { getTemplateById } from "@/utils/resumeTemplates";

const ResumeBuilder = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("All Templates");
  const [showMyResumes, setShowMyResumes] = useState(false);
  const [savedResumes, setSavedResumes] = useState(getSavedResumes());

  const filteredTemplates =
    activeCategory === "All Templates"
      ? resumeTemplates
      : resumeTemplates.filter((t) => t.category === activeCategory);

  const refreshSaved = () => setSavedResumes(getSavedResumes());

  const handleUseTemplate = (templateId) => {
    navigate(`/resume-builder/edit/${templateId}`);
  };

  const handleOpenSaved = (resume) => {
    setShowMyResumes(false);
    navigate(`/resume-builder/edit/${resume.templateId}?resumeId=${resume.id}`);
  };

  const handleDeleteSaved = (id, e) => {
    e.stopPropagation();
    deleteResume(id);
    refreshSaved();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-indigo-700 sm:text-4xl">
              Resume Builder
            </h1>
            <p className="mt-2 max-w-2xl text-gray-600">
              Create professional ATS-friendly resumes in minutes. Choose a
              template to get started.
            </p>
          </div>
          <Button
            onClick={() => {
              refreshSaved();
              setShowMyResumes(true);
            }}
            className="shrink-0 bg-indigo-600 hover:bg-indigo-700"
          >
            <FileText className="mr-2 h-4 w-4" />
            My Resumes ({savedResumes.length})
          </Button>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                activeCategory === cat
                  ? "bg-[#022bf8] text-white shadow-md"
                  : "bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((template) => (
            <article
              key={template.id}
              className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="p-3">
                <ResumeTemplatePreview template={template} />
              </div>
              <div className="border-t border-gray-100 px-4 py-4">
                <h3 className="font-bold text-gray-900">{template.name}</h3>
                <p className="mt-1 text-xs text-gray-500">{template.description}</p>
                <div className="mt-3 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleUseTemplate(template.id)}
                  >
                    Preview & Edit
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1 bg-[#022bf8] hover:bg-[#0122cc]"
                    onClick={() => handleUseTemplate(template.id)}
                  >
                    Use Template
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <Dialog open={showMyResumes} onOpenChange={setShowMyResumes}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>My Saved Resumes</DialogTitle>
          </DialogHeader>
          {savedResumes.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-500">
              No saved resumes yet. Pick a template and click Save while editing.
            </p>
          ) : (
            <ul className="max-h-80 space-y-2 overflow-y-auto">
              {savedResumes.map((resume) => {
                const template = getTemplateById(resume.templateId);
                return (
                  <li
                    key={resume.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleOpenSaved(resume)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && handleOpenSaved(resume)
                    }
                    className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-100 p-3 hover:bg-gray-50"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {resume.fullName || "Untitled Resume"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {template?.name} ·{" "}
                        {new Date(resume.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteSaved(resume.id, e)}
                      className="rounded p-1 text-red-500 hover:bg-red-50"
                      aria-label="Delete resume"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default ResumeBuilder;
