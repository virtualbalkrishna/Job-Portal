import { saveAs } from "file-saver";

const esc = (str) =>
  (str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const sectionBar = (title, accent) =>
  `<table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:8px;"><tr>
    <td style="font-size:11pt;font-weight:bold;text-transform:uppercase;letter-spacing:1px;color:${accent};white-space:nowrap;padding-right:10px;">${title}</td>
    <td width="100%" style="border-bottom:1.5px solid ${accent};opacity:0.4;"></td>
  </tr></table>`;

const buildWordHtml = (resume, template) => {
  const accent = template.accentColor || "#1e3a8a";
  const isTwoColumn = template.layout === "two-column";

  const contactParts = [resume.email, resume.phone, resume.linkedin, resume.github].filter(Boolean);
  const contactHtml = contactParts.join(" &nbsp;|&nbsp; ");

  const skillsHtml = (resume.skills || [])
    .filter(Boolean)
    .map((s) => `<span style="display:inline-block;background:#f3f4f6;padding:2px 12px;margin:2px 4px 2px 0;border-radius:20px;font-size:9.5pt;">${esc(s)}</span>`)
    .join("");

  const certHtml = (resume.certifications || [])
    .filter(Boolean)
    .map((c) => `<li style="margin-bottom:2px;font-size:10pt;">${esc(c)}</li>`)
    .join("");

  const expHtml = (resume.experience || [])
    .map((exp) => {
      const dateRange = [exp.startDate, exp.endDate].filter(Boolean).join(" &ndash; ");
      const bullets = (exp.bullets || [])
        .filter(Boolean)
        .map((b) => `<li style="margin-bottom:2px;font-size:10pt;">${esc(b)}</li>`)
        .join("");
      return `
        <div style="margin-bottom:14px;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td>
                <div style="font-size:11pt;font-weight:bold;color:#111827;">${esc(exp.jobTitle)}</div>
                <div style="font-size:10pt;color:#374151;">
                  ${esc(exp.company)}${exp.company && exp.location ? " &middot; " : ""}${esc(exp.location)}
                </div>
              </td>
              <td align="right" style="font-size:9pt;color:#6b7280;white-space:nowrap;vertical-align:top;">
                ${esc(dateRange)}
              </td>
            </tr>
          </table>
          <ul style="margin:4px 0 0 0;padding-left:18px;">${bullets}</ul>
        </div>`;
    })
    .join("");

  const eduHtml = (resume.education || [])
    .map((edu) => {
      const loc = [edu.school, edu.location].filter(Boolean).join(" &middot; ");
      return `
        <div style="margin-bottom:10px;">
          <div style="font-size:11pt;font-weight:bold;color:#111827;">${esc(edu.degree)}</div>
          <div style="font-size:10pt;color:#374151;">${esc(loc)}</div>
          <div style="font-size:9pt;color:#6b7280;">${esc(edu.graduationYear)}</div>
        </div>`;
    })
    .join("");

  const pageStyle = `font-family:Georgia,'Times New Roman',serif; color:#374151;`;
  const pageMargins = `margin:0.8in 0.75in;`;

  let bodyContent;

  if (isTwoColumn) {
    bodyContent = `
      <table width="100%" height="100%" cellpadding="0" cellspacing="0" style="${pageStyle}">
        <tr>
          <!-- Left sidebar -->
          <td width="32%" style="background-color:${accent};color:#ffffff;padding:0.6in 0.4in;vertical-align:top;">
            <div style="font-size:16pt;font-weight:bold;margin-bottom:4px;">${esc(resume.fullName || "Your Name")}</div>
            <div style="font-size:9pt;opacity:0.85;margin-bottom:18px;">${esc(resume.title || "")}</div>
            <div style="font-size:8pt;font-weight:bold;text-transform:uppercase;letter-spacing:1px;opacity:0.7;margin-bottom:4px;">Contact</div>
            <div style="font-size:8pt;opacity:0.9;margin-bottom:18px;">
              ${["email", "phone", "linkedin", "github"]
                .map((f) => esc(resume[f]))
                .filter(Boolean)
                .join("<br/>")}
            </div>
            <div style="font-size:8pt;font-weight:bold;text-transform:uppercase;letter-spacing:1px;opacity:0.7;margin-bottom:4px;">Skills</div>
            <div style="font-size:8pt;opacity:0.9;">
              ${(resume.skills || []).filter(Boolean).join(" &middot; ")}
            </div>
          </td>
          <!-- Right content -->
          <td width="68%" style="padding:0.6in 0.45in;vertical-align:top;">
            ${sectionBar("Summary", accent)}
            <p style="font-size:10pt;line-height:1.5;margin:0 0 18px 0;color:#374151;">${esc(resume.summary || "")}</p>

            ${sectionBar("Experience", accent)}
            ${expHtml}

            ${sectionBar("Education", accent)}
            ${eduHtml}

            ${certHtml ? sectionBar("Certifications", accent) : ""}
            ${certHtml ? `<ul style="margin:0 0 0 18px;padding:0;">${certHtml}</ul>` : ""}
          </td>
        </tr>
      </table>`;
  } else {
    bodyContent = `
      <div style="text-align:center;margin-bottom:16px;">
        <div style="font-size:22pt;font-weight:bold;letter-spacing:0.5px;color:${accent};">${esc(resume.fullName || "Your Name")}</div>
        <div style="font-size:11pt;font-style:italic;color:#4b5563;margin-top:2px;">${esc(resume.title || "")}</div>
        <div style="font-size:9pt;color:#6b7280;margin-top:6px;">${contactHtml}</div>
      </div>
      <hr style="border:none;border-top:1.5px solid ${accent};margin:14px 0;opacity:0.5;">

      ${sectionBar("Summary", accent)}
      <p style="font-size:10.5pt;line-height:1.5;margin:0 0 18px 0;color:#374151;">${esc(resume.summary || "")}</p>

      ${sectionBar("Experience", accent)}
      ${expHtml}

      ${sectionBar("Education", accent)}
      ${eduHtml}

      ${skillsHtml ? sectionBar("Skills", accent) : ""}
      ${skillsHtml ? `<div style="margin-bottom:16px;">${skillsHtml}</div>` : ""}

      ${certHtml ? sectionBar("Certifications", accent) : ""}
      ${certHtml ? `<ul style="margin:0 0 0 18px;padding:0;">${certHtml}</ul>` : ""}`;
  }

  return `<!DOCTYPE html>
<html xmlns:o='urn:schemas-microsoft-com:office:office'
      xmlns:w='urn:schemas-microsoft-com:office:word'
      xmlns='http://www.w3.org/TR/REC-html40'>
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Type" content="text/html; charset=utf-8">
<!--[if gte mso 9]>
<xml>
  <w:WordDocument>
    <w:View>Print</w:View>
    <w:Zoom>100</w:Zoom>
  </w:WordDocument>
</xml>
<![endif]-->
<style>
  body { ${pageStyle} ${pageMargins} font-size:10.5pt; }
  @page { size: 8.5in 11in; margin: 0.8in 0.75in; }
  ul { list-style: disc; }
  li { margin-bottom: 2px; }
</style>
</head>
<body>
${bodyContent}
</body>
</html>`;
};

export const downloadResumeDocx = async (resume, template) => {
  const html = buildWordHtml(resume, template);
  const blob = new Blob([html], { type: "application/msword" });
  const fileName = `${(resume.fullName || "resume").replace(/\s+/g, "_")}_${template.id}.doc`;
  saveAs(blob, fileName);
};
