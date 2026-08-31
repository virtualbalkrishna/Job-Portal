import React from "react";
import { sampleResume } from "@/utils/resumeDefaults";

const ResumeTemplatePreview = ({ template, data = sampleResume() }) => {
  const accent = template.accentColor;
  const isTwoColumn = template.layout === "two-column";

  const displayName = data.fullName || "JOHN DOE";
  const displayTitle = data.title || "Software Engineer";

  if (isTwoColumn) {
    return (
      <div className="flex h-full min-h-[280px] overflow-hidden rounded-lg border border-gray-200 bg-white text-[6px] leading-tight text-gray-800 shadow-sm">
        <div
          className="w-[32%] shrink-0 p-2 text-white"
          style={{ backgroundColor: accent }}
        >
          <p className="text-[8px] font-bold uppercase tracking-wide">
            {displayName}
          </p>
          <p className="mt-0.5 text-[5px] opacity-90">{displayTitle}</p>
          <p className="mt-2 text-[5px] font-semibold uppercase opacity-80">
            Contact
          </p>
          <p className="mt-0.5 opacity-90">{data.email}</p>
          <p className="opacity-90">{data.phone}</p>
          <p className="mt-2 text-[5px] font-semibold uppercase opacity-80">
            Skills
          </p>
          <p className="mt-0.5 opacity-90">
            {(data.skills || []).slice(0, 4).join(" · ")}
          </p>
        </div>
        <div className="flex-1 p-2">
          <p
            className="text-[5px] font-bold uppercase tracking-wider"
            style={{ color: accent }}
          >
            Summary
          </p>
          <p className="mt-0.5 line-clamp-3 text-gray-600">{data.summary}</p>
          <p
            className="mt-2 text-[5px] font-bold uppercase tracking-wider"
            style={{ color: accent }}
          >
            Experience
          </p>
          {(data.experience || []).slice(0, 2).map((exp) => (
            <div key={exp.id} className="mt-1">
              <p className="font-semibold">{exp.jobTitle}</p>
              <p className="text-gray-500">{exp.company}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[280px] overflow-hidden rounded-lg border border-gray-200 bg-white p-3 text-[6px] leading-tight text-gray-800 shadow-sm">
      <div className="text-center">
        <p
          className="text-[9px] font-bold tracking-wide"
          style={{ color: accent }}
        >
          {displayName}
        </p>
        <p className="mt-0.5 italic text-gray-600">{displayTitle}</p>
        <p className="mt-1 text-[5px] text-gray-500">
          {data.email} | {data.phone}
        </p>
      </div>
      <hr className="my-2" style={{ borderColor: accent }} />
      <p
        className="text-[5px] font-bold uppercase tracking-wider"
        style={{ color: accent }}
      >
        Summary
      </p>
      <p className="mt-0.5 line-clamp-2 text-gray-600">{data.summary}</p>
      <p
        className="mt-2 text-[5px] font-bold uppercase tracking-wider"
        style={{ color: accent }}
      >
        Experience
      </p>
      {(data.experience || []).slice(0, 2).map((exp) => (
        <div key={exp.id} className="mt-1">
          <p className="font-semibold">{exp.jobTitle}</p>
          <p className="text-gray-500">
            {exp.company} · {exp.startDate} - {exp.endDate}
          </p>
          <ul className="ml-2 list-disc text-gray-600">
            {(exp.bullets || []).slice(0, 1).map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        </div>
      ))}
      <p
        className="mt-2 text-[5px] font-bold uppercase tracking-wider"
        style={{ color: accent }}
      >
        Skills
      </p>
      <p className="mt-0.5 text-gray-600">
        {(data.skills || []).slice(0, 5).join(" · ")}
      </p>
    </div>
  );
};

export default ResumeTemplatePreview;
