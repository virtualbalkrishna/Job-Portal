import { USER_API_ENDPOINT } from "./data";

/**
 * downloadResume
 * ──────────────────────────────────────────────────────────────────
 * Triggers a file download by routing the request through the backend proxy.
 * This completely bypasses Cloudinary CORS issues and forces the browser 
 * to show a "Save As" dialog using backend attachment headers.
 *
 * @param {string} url           - Direct URL to the resume file
 * @param {string} filename      - Name shown in the save dialog
 */
export const downloadResume = (url, filename = "Resume.pdf") => {
  if (!url) return;
  
  const proxyUrl = `${USER_API_ENDPOINT}/resume/proxy?url=${encodeURIComponent(url)}&filename=${encodeURIComponent(filename)}&disposition=attachment`;

  const link = document.createElement("a");
  link.href = proxyUrl;
  link.download = filename;
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const getResumeProxyUrl = (url, filename = "Resume.pdf", disposition = "inline") => {
  if (!url) return "#";
  return `${USER_API_ENDPOINT}/resume/proxy?url=${encodeURIComponent(url)}&filename=${encodeURIComponent(filename)}&disposition=${disposition}`;
};


