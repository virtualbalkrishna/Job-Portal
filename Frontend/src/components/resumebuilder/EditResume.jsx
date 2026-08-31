import { useState, useEffect } from "react";
import { Link, useParams, useSearchParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { TOKEN_API_ENDPOINT } from "@/utils/data";
import { setUser } from "@/redux/authSlice";
import TokenAlertModal from "../components_lite/TokenAlertModal";
import {
  ChevronLeft,
  Check,
  Download,
  Plus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "../components_lite/Navbar";
import { Button } from "../ui/button";
import { getTemplateById } from "@/utils/resumeTemplates";
import { createEmptyResume, sampleResume } from "@/utils/resumeDefaults";
import { getResumeById, saveResume } from "@/utils/resumeStorage";
import { downloadResumeDocx } from "@/utils/generateResumeDocx";

/* ── Inline click-to-edit field ───────────────────────────── */
const EditableField = ({ value, onChange, className = "", placeholder, multiline = false, style, isInline = false }) => {
  const [editing, setEditing] = useState(false);

  if (multiline) {
    return editing ? (
      <textarea
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => setEditing(false)}
        placeholder={placeholder}
        style={style}
        className={`w-full resize-none rounded border border-indigo-200 bg-indigo-50/50 p-2 text-sm outline-none focus:border-indigo-400 ${className}`}
        rows={4}
      />
    ) : (
      <span
        role="textbox"
        tabIndex={0}
        onClick={() => setEditing(true)}
        onFocus={() => setEditing(true)}
        onKeyDown={(e) => { if (e.key === "Enter") setEditing(true); if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) setEditing(true); }}
        style={style}
        className={`cursor-text rounded px-1 hover:bg-indigo-50/50 ${className} ${!value ? "italic text-gray-300" : ""}`}
      >
        {value || placeholder}
      </span>
    );
  }

  if (isInline) {
    return editing ? (
      <input
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => setEditing(false)}
        onKeyDown={(e) => e.key === "Enter" && setEditing(false)}
        placeholder={placeholder}
        style={style}
        className={`inline rounded border border-indigo-200 bg-indigo-50/50 px-1 outline-none focus:border-indigo-400 ${className}`}
      />
    ) : (
      <span
        role="textbox"
        tabIndex={0}
        onClick={() => setEditing(true)}
        onFocus={() => setEditing(true)}
        onKeyDown={(e) => { if (e.key === "Enter") setEditing(true); if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) setEditing(true); }}
        style={style}
        className={`cursor-text rounded px-0.5 hover:bg-indigo-50/50 ${className} ${!value ? "italic text-gray-300" : ""}`}
      >
        {value || placeholder}
      </span>
    );
  }

  return editing ? (
    <input
      autoFocus
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={() => setEditing(false)}
      onKeyDown={(e) => e.key === "Enter" && setEditing(false)}
      placeholder={placeholder}
      style={style}
      className={`w-full rounded border border-indigo-200 bg-indigo-50/50 px-2 py-1 outline-none focus:border-indigo-400 ${className}`}
    />
  ) : (
    <span
      role="textbox"
      tabIndex={0}
      onClick={() => setEditing(true)}
      onFocus={() => setEditing(true)}
      onKeyDown={(e) => { if (e.key === "Enter") setEditing(true); if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) setEditing(true); }}
      style={style}
      className={`cursor-text rounded px-1 hover:bg-indigo-50/50 ${className} ${!value ? "italic text-gray-300" : ""}`}
    >
      {value || placeholder}
    </span>
  );
};

/* ── Section header with underline bar ────────────────────── */
const SectionBar = ({ title, accent }) => (
  <div className="mb-3 flex items-center gap-3">
    <h2 className="text-[11pt] font-bold uppercase tracking-[1px]" style={{ color: accent }}>
      {title}
    </h2>
    <div className="flex-1" style={{ borderBottom: `1.5px solid ${accent}`, opacity: 0.4 }} />
  </div>
);

/* ── Add/Remove buttons for list sections ─────────────────── */
const AddRemoveRow = ({ onAdd, onRemove, showRemove }) => (
  <div className="mt-2 flex gap-2">
    <Button type="button" size="xs" variant="outline" onClick={onAdd}>
      <Plus className="mr-1 h-3 w-3" /> Add
    </Button>
    {showRemove && (
      <Button type="button" size="xs" variant="destructive" onClick={onRemove}>
        Remove
      </Button>
    )}
  </div>
);

/* ============================================================
   EditResume Component
   ============================================================ */
const EditResume = () => {
  const { templateId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [searchParams] = useSearchParams();
  const resumeId = searchParams.get("resumeId");
  const template = getTemplateById(templateId);
  const accent = template.accentColor;
  const isTwoColumn = template.layout === "two-column";
  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);

  const requireAuth = () => {
    if (!user) {
      toast.error("Please login to save or download resumes");
      navigate("/login");
      return false;
    }
    return true;
  };

  const [resume, setResume] = useState(() => {
    if (resumeId) {
      const saved = getResumeById(resumeId);
      if (saved) return saved;
    }
    const base = createEmptyResume();
    Object.assign(base, sampleResume());
    base.templateId = templateId;
    base.id = crypto.randomUUID();
    return base;
  });

  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    setResume((prev) => ({ ...prev, templateId }));
  }, [templateId]);

  const update = (field, value) => setResume((prev) => ({ ...prev, [field]: value }));

  const updateExperience = (index, field, value) => {
    setResume((prev) => {
      const experience = [...prev.experience];
      experience[index] = { ...experience[index], [field]: value };
      return { ...prev, experience };
    });
  };

  const updateBullet = (expIndex, bulletIndex, value) => {
    setResume((prev) => {
      const experience = [...prev.experience];
      const bullets = [...experience[expIndex].bullets];
      bullets[bulletIndex] = value;
      experience[expIndex] = { ...experience[expIndex], bullets };
      return { ...prev, experience };
    });
  };

  const addExperience = () =>
    setResume((prev) => ({
      ...prev,
      experience: [...prev.experience, { id: crypto.randomUUID(), jobTitle: "", company: "", location: "", startDate: "", endDate: "", bullets: [""] }],
    }));

  const removeExperience = (index) =>
    setResume((prev) => ({ ...prev, experience: prev.experience.filter((_, i) => i !== index) }));

  const addBullet = (expIndex) => {
    setResume((prev) => {
      const experience = [...prev.experience];
      experience[expIndex] = { ...experience[expIndex], bullets: [...experience[expIndex].bullets, ""] };
      return { ...prev, experience };
    });
  };

  const removeBullet = (expIndex, bulletIndex) => {
    setResume((prev) => {
      const experience = [...prev.experience];
      const bullets = experience[expIndex].bullets.filter((_, i) => i !== bulletIndex);
      experience[expIndex] = { ...experience[expIndex], bullets: bullets.length ? bullets : [""] };
      return { ...prev, experience };
    });
  };

  const updateEducation = (index, field, value) => {
    setResume((prev) => {
      const education = [...prev.education];
      education[index] = { ...education[index], [field]: value };
      return { ...prev, education };
    });
  };

  const addEducation = () =>
    setResume((prev) => ({
      ...prev,
      education: [...prev.education, { id: crypto.randomUUID(), degree: "", school: "", location: "", graduationYear: "" }],
    }));

  const updateListItem = (field, index, value) => {
    setResume((prev) => {
      const list = [...prev[field]];
      list[index] = value;
      return { ...prev, [field]: list };
    });
  };

  const addListItem = (field) => setResume((prev) => ({ ...prev, [field]: [...prev[field], ""] }));
  const removeListItem = (field, index) => setResume((prev) => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }));

  const handleSave = () => {
    if (!requireAuth()) return;
    const saved = saveResume({ ...resume, templateId });
    setResume(saved);
    toast.success("Resume saved successfully!");
  };

  const handleDownload = () => {
    if (!requireAuth()) return;
    setIsTokenModalOpen(true);
  };

  const confirmDownload = async () => {
    setIsTokenModalOpen(false);
    setDownloading(true);
    try {
      // Call backend to deduct tokens or verify free slots
      const res = await axios.post(
        `${TOKEN_API_ENDPOINT}/consume`,
        { actionType: "resumeBuilder" },
        { withCredentials: true }
      );

      if (res.data.success) {
        // Sync Redux state with updated token balance
        dispatch(setUser(res.data.user));

        // Generate the DOCX download
        await downloadResumeDocx(resume, template);
        toast.success("Resume downloaded as .docx");
      } else {
        toast.error("Token verification failed");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to download resume");
    } finally {
      setDownloading(false);
    }
  };

  const contactParts = [resume.email, resume.phone, resume.linkedin, resume.github].filter(Boolean);

  /* ── Single-column layout ────────────────────────────────── */
  const renderSingleColumn = () => (
    <div className="min-h-[1056px] bg-white shadow-xl" style={{ padding: "0.8in 0.75in", fontFamily: "Georgia, 'Times New Roman', serif" }}>
      {/* Header */}
      <div className="text-center" style={{ marginBottom: 16 }}>
        <EditableField
          value={resume.fullName}
          onChange={(v) => update("fullName", v)}
          placeholder="YOUR NAME"
          className="text-[22pt] font-bold tracking-wide"
          style={{ color: accent }}
        />
        <EditableField
          value={resume.title}
          onChange={(v) => update("title", v)}
          placeholder="Professional Title"
          className="mt-0.5 block text-[11pt] italic"
          style={{ color: "#4b5563" }}
        />
        <div className="mt-2 flex flex-wrap justify-center gap-x-1 text-[9pt]" style={{ color: "#6b7280" }}>
          {contactParts.map((part, i) => (
            <span key={i}>
              {i > 0 && <span className="mx-1">|</span>}
              <EditableField
                value={part}
                onChange={(v) => {
                  const fields = ["email", "phone", "linkedin", "github"];
                  const key = fields[contactParts.indexOf(part)];
                  if (key) update(key, v);
                }}
                isInline
                className="text-[9pt]"
              />
            </span>
          ))}
          {contactParts.length === 0 && (
            <span className="italic text-gray-300">email | phone | linkedin | github</span>
          )}
        </div>
      </div>

      <hr style={{ border: "none", borderTop: `1.5px solid ${accent}`, margin: "14px 0", opacity: 0.5 }} />

      {/* Summary */}
      <section style={{ marginBottom: 18 }}>
        <SectionBar title="Summary" accent={accent} />
        <EditableField
          value={resume.summary}
          onChange={(v) => update("summary", v)}
          placeholder="Write a brief professional summary..."
          multiline
          className="text-[10.5pt] leading-relaxed"
          style={{ color: "#374151", lineHeight: 1.5 }}
        />
      </section>

      {/* Experience */}
      <section style={{ marginBottom: 18 }}>
        <div className="flex items-center justify-between">
          <SectionBar title="Experience" accent={accent} />
          <div className="flex gap-1">
            <Button type="button" size="xs" variant="outline" onClick={addExperience}>
              <Plus className="h-3 w-3" />
            </Button>
            {resume.experience.length > 1 && (
              <Button type="button" size="xs" variant="destructive" onClick={() => removeExperience(resume.experience.length - 1)}>
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>
        {resume.experience.map((exp, expIndex) => (
          <div key={exp.id} style={{ marginBottom: 14 }}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <EditableField
                  value={exp.jobTitle}
                  onChange={(v) => updateExperience(expIndex, "jobTitle", v)}
                  placeholder="Job Title"
                  className="text-[11pt] font-bold"
                  style={{ color: "#111827" }}
                />
                <div className="flex flex-wrap items-center gap-1 text-[10pt]" style={{ color: "#374151" }}>
                  <EditableField
                    value={exp.company}
                    onChange={(v) => updateExperience(expIndex, "company", v)}
                    placeholder="Company"
                    isInline
                    className="text-[10pt]"
                  />
                  {(exp.company || exp.location) && <span>&middot;</span>}
                  <EditableField
                    value={exp.location}
                    onChange={(v) => updateExperience(expIndex, "location", v)}
                    placeholder="Location"
                    isInline
                    className="text-[10pt]"
                  />
                </div>
              </div>
              <div className="shrink-0 text-[9pt] whitespace-nowrap" style={{ color: "#6b7280" }}>
                <EditableField
                  value={exp.startDate}
                  onChange={(v) => updateExperience(expIndex, "startDate", v)}
                  placeholder="Start"
                  isInline
                  className="text-[9pt] text-right"
                />
                <span className="mx-1">–</span>
                <EditableField
                  value={exp.endDate}
                  onChange={(v) => updateExperience(expIndex, "endDate", v)}
                  placeholder="End"
                  isInline
                  className="text-[9pt] text-right"
                />
              </div>
            </div>
            <ul style={{ margin: "4px 0 0 0", paddingLeft: 18, listStyle: "disc", fontSize: "10pt", color: "#374151" }}>
              {exp.bullets.map((bullet, bulletIndex) => (
                <li key={bulletIndex} className="group/bullet flex items-start" style={{ marginBottom: 2 }}>
                  <EditableField
                    value={bullet}
                    onChange={(v) => updateBullet(expIndex, bulletIndex, v)}
                    placeholder="Describe an achievement..."
                    isInline
                    className="text-[10pt] flex-1 -ml-1"
                  />
                  <button
                    type="button"
                    onClick={() => removeBullet(expIndex, bulletIndex)}
                    className="opacity-0 group-hover/bullet:opacity-100 shrink-0 rounded-full bg-red-100 p-0.5 text-red-500 hover:bg-red-200 transition-opacity"
                    aria-label="Remove bullet"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => addBullet(expIndex)} className="text-[9pt] mt-1 text-indigo-500 hover:text-indigo-700">
              + Add bullet
            </button>
          </div>
        ))}
      </section>

      {/* Education */}
      <section style={{ marginBottom: 18 }}>
        <div className="flex items-center justify-between">
          <SectionBar title="Education" accent={accent} />
          <AddRemoveRow onAdd={addEducation} onRemove={() => setResume((p) => ({ ...p, education: [] }))} showRemove={resume.education.length > 0} />
        </div>
        {resume.education.map((edu, index) => (
          <div key={edu.id} style={{ marginBottom: 10 }}>
            <EditableField
              value={edu.degree}
              onChange={(v) => updateEducation(index, "degree", v)}
              placeholder="Degree"
              className="text-[11pt] font-bold"
              style={{ color: "#111827" }}
            />
            <div className="flex flex-wrap items-center gap-1 text-[10pt]" style={{ color: "#374151" }}>
              <EditableField value={edu.school} onChange={(v) => updateEducation(index, "school", v)} placeholder="School / University" isInline className="text-[10pt]" />
              {edu.school && edu.location && <span>&middot;</span>}
              <EditableField value={edu.location} onChange={(v) => updateEducation(index, "location", v)} placeholder="Location" isInline className="text-[10pt]" />
            </div>
            <EditableField
              value={edu.graduationYear}
              onChange={(v) => updateEducation(index, "graduationYear", v)}
              placeholder="Graduation Year"
              isInline
              className="text-[9pt]"
              style={{ color: "#6b7280" }}
            />
          </div>
        ))}
      </section>

      {/* Skills */}
      <section style={{ marginBottom: 18 }}>
        <div className="flex items-center justify-between">
          <SectionBar title="Skills" accent={accent} />
          <AddRemoveRow onAdd={() => addListItem("skills")} onRemove={() => setResume((p) => ({ ...p, skills: [] }))} showRemove={resume.skills.length > 0} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {resume.skills.map((skill, index) => (
            <span key={index} className="group/skill inline-flex items-center gap-0.5 rounded-full bg-gray-100 px-3 py-1 text-[9.5pt]">
              <EditableField
                value={skill}
                onChange={(v) => updateListItem("skills", index, v)}
                placeholder="skill"
                isInline
                className="text-[9.5pt]"
              />
              <button
                type="button"
                onClick={() => removeListItem("skills", index)}
                className="text-red-400 hover:text-red-600 opacity-0 group-hover/skill:opacity-100 transition-opacity"
                aria-label="Remove skill"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </span>
          ))}
          {resume.skills.length === 0 && (
            <span className="text-[9.5pt] text-gray-300 italic">Click + Add to add skills</span>
          )}
        </div>
      </section>

      {/* Certifications */}
      <section style={{ marginBottom: 18 }}>
        <div className="flex items-center justify-between">
          <SectionBar title="Certifications" accent={accent} />
          <AddRemoveRow onAdd={() => addListItem("certifications")} onRemove={() => setResume((p) => ({ ...p, certifications: [] }))} showRemove={resume.certifications.length > 0} />
        </div>
        <ul className="text-[10pt]" style={{ paddingLeft: 18, listStyle: "disc", color: "#374151" }}>
          {resume.certifications.map((cert, index) => (
            <li key={index} className="group/cert flex items-center gap-1" style={{ marginBottom: 3 }}>
              <EditableField
                value={cert}
                onChange={(v) => updateListItem("certifications", index, v)}
                placeholder="Certification name"
                isInline
                className="text-[10pt] -ml-1"
              />
              <button
                type="button"
                onClick={() => removeListItem("certifications", index)}
                className="opacity-0 group-hover/cert:opacity-100 text-red-400 hover:text-red-600 transition-opacity"
                aria-label="Remove certification"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </li>
          ))}
          {resume.certifications.length === 0 && (
            <li className="text-[10pt] text-gray-300 italic">None listed</li>
          )}
        </ul>
      </section>
    </div>
  );

  /* ── Two-column layout ─────────────────────────────────── */
  const renderTwoColumn = () => (
    <div className="min-h-[1056px] bg-white shadow-xl flex" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
      {/* Left sidebar */}
      <div style={{ width: "32%", backgroundColor: accent, padding: "0.6in 0.4in", color: "#ffffff" }}>
        <EditableField
          value={resume.fullName}
          onChange={(v) => update("fullName", v)}
          placeholder="YOUR NAME"
          className="text-[16pt] font-bold leading-tight"
          style={{ color: "#ffffff", marginBottom: 4 }}
        />
        <EditableField
          value={resume.title}
          onChange={(v) => update("title", v)}
          placeholder="Title"
          className="text-[9pt]"
          style={{ color: "rgba(255,255,255,0.85)", marginBottom: 18 }}
        />

        <div className="text-[8pt] font-bold uppercase tracking-[1px] mb-1" style={{ opacity: 0.7 }}>Contact</div>
        <div className="text-[8pt] flex flex-col gap-0.5" style={{ opacity: 0.9, marginBottom: 18 }}>
          {["email", "phone", "linkedin", "github"].map((field) => (
            <EditableField
              key={field}
              value={resume[field]}
              onChange={(v) => update(field, v)}
              placeholder={field}
              isInline
              className="text-[8pt]"
              style={{ color: "#ffffff" }}
            />
          ))}
        </div>

        <div className="text-[8pt] font-bold uppercase tracking-[1px] mb-1" style={{ opacity: 0.7 }}>Skills</div>
        <div className="text-[8pt] flex flex-wrap gap-1" style={{ opacity: 0.9 }}>
          {resume.skills.filter(Boolean).map((s, i) => (
            <span key={i}>
              <EditableField
                value={s}
                onChange={(v) => updateListItem("skills", i, v)}
                isInline
                className="text-[8pt]"
                style={{ color: "#ffffff" }}
              />
              {i < resume.skills.filter(Boolean).length - 1 && " · "}
            </span>
          ))}
        </div>
      </div>

      {/* Right content */}
      <div style={{ width: "68%", padding: "0.6in 0.45in" }}>
        <SectionBar title="Summary" accent={accent} />
        <EditableField
          value={resume.summary}
          onChange={(v) => update("summary", v)}
          placeholder="Write a brief professional summary..."
          multiline
          className="text-[10pt] leading-relaxed"
          style={{ color: "#374151", lineHeight: 1.5, marginBottom: 18 }}
        />

        <SectionBar title="Experience" accent={accent} />
        <div className="mb-2">
          <Button type="button" size="xs" variant="outline" onClick={addExperience}>
            <Plus className="mr-1 h-3 w-3" /> Add
          </Button>
        </div>
        {resume.experience.map((exp, expIndex) => (
          <div key={exp.id} style={{ marginBottom: 14 }}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <EditableField
                  value={exp.jobTitle}
                  onChange={(v) => updateExperience(expIndex, "jobTitle", v)}
                  placeholder="Job Title"
                  className="text-[10.5pt] font-bold"
                  style={{ color: "#111827" }}
                />
                <div className="text-[9.5pt]" style={{ color: "#374151" }}>
                  <EditableField value={exp.company} onChange={(v) => updateExperience(expIndex, "company", v)} placeholder="Company" isInline className="text-[9.5pt]" />
                  {exp.company && exp.location && <span> &middot; </span>}
                  <EditableField value={exp.location} onChange={(v) => updateExperience(expIndex, "location", v)} placeholder="Location" isInline className="text-[9.5pt]" />
                </div>
              </div>
              <div className="shrink-0 text-[8.5pt] whitespace-nowrap" style={{ color: "#6b7280" }}>
                <EditableField value={exp.startDate} onChange={(v) => updateExperience(expIndex, "startDate", v)} placeholder="Start" isInline className="text-[8.5pt]" />
                <span className="mx-1">–</span>
                <EditableField value={exp.endDate} onChange={(v) => updateExperience(expIndex, "endDate", v)} placeholder="End" isInline className="text-[8.5pt]" />
              </div>
            </div>
            <ul style={{ margin: "3px 0 0 0", paddingLeft: 16, listStyle: "disc", fontSize: "9.5pt", color: "#374151" }}>
              {exp.bullets.map((bullet, bulletIndex) => (
                <li key={bulletIndex} className="group/bullet flex items-start" style={{ marginBottom: 1 }}>
                  <EditableField value={bullet} onChange={(v) => updateBullet(expIndex, bulletIndex, v)} placeholder="Describe an achievement..." isInline className="text-[9.5pt] flex-1 -ml-1" />
                  <button type="button" onClick={() => removeBullet(expIndex, bulletIndex)} className="opacity-0 group-hover/bullet:opacity-100 shrink-0 text-red-400 hover:text-red-600 transition-opacity" aria-label="Remove bullet"><X className="h-2.5 w-2.5" /></button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => addBullet(expIndex)} className="text-[8.5pt] text-indigo-500 hover:text-indigo-700">+ Add bullet</button>
            {resume.experience.length > 1 && (
              <button type="button" onClick={() => removeExperience(expIndex)} className="text-[8.5pt] ml-2 text-red-500 hover:text-red-700">Remove</button>
            )}
          </div>
        ))}

        <SectionBar title="Education" accent={accent} />
        {resume.education.map((edu, index) => (
          <div key={edu.id} style={{ marginBottom: 8 }}>
            <EditableField value={edu.degree} onChange={(v) => updateEducation(index, "degree", v)} placeholder="Degree" className="text-[10.5pt] font-bold" style={{ color: "#111827" }} />
            <div className="text-[9.5pt]" style={{ color: "#374151" }}>
              <EditableField value={edu.school} onChange={(v) => updateEducation(index, "school", v)} placeholder="School" isInline className="text-[9.5pt]" />
              {edu.school && edu.location && <span> &middot; </span>}
              <EditableField value={edu.location} onChange={(v) => updateEducation(index, "location", v)} placeholder="Location" isInline className="text-[9.5pt]" />
            </div>
            <EditableField value={edu.graduationYear} onChange={(v) => updateEducation(index, "graduationYear", v)} placeholder="Year" isInline className="text-[8.5pt]" style={{ color: "#6b7280" }} />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      {/* Top toolbar */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h1 className="text-lg font-extrabold text-indigo-700">Edit Resume</h1>
            <p className="text-xs text-gray-500">
              Template: {template.name} &middot; Click any field to edit
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/resume-builder" className="flex items-center gap-1 text-sm text-gray-600 hover:text-indigo-600">
              <ChevronLeft className="h-4 w-4" /> Back
            </Link>
            <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700">
              <Check className="mr-1 h-4 w-4" /> Save
            </Button>
            <Button onClick={handleDownload} disabled={downloading} className="bg-teal-600 hover:bg-teal-700">
              <Download className="mr-1 h-4 w-4" />
              {downloading ? "Generating..." : "Download .docx"}
            </Button>
          </div>
        </div>
      </div>

      {/* Resume Paper */}
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {isTwoColumn ? renderTwoColumn() : renderSingleColumn()}
      </div>

      <TokenAlertModal
        isOpen={isTokenModalOpen}
        onClose={() => setIsTokenModalOpen(false)}
        onConfirm={confirmDownload}
        cost={7}
        actionName="Resume Builder Download"
        user={user}
      />
    </div>
  );
};

export default EditResume;
