export const formatSalary = (value) => {
  if (value === null || value === undefined) return "Not disclosed";

  const raw = String(value).trim();
  if (!raw) return "Not disclosed";

  // Remove extra spaces to normalize forms like "12 LPA", "12lpa", " 12  LPA ".
  const normalized = raw.replace(/\s+/g, "");
  const upper = normalized.toUpperCase();

  if (upper.endsWith("LPA")) {
    const numberPart = upper.replace(/LPA$/, "");
    if (/^\d+(\.\d+)?$/.test(numberPart)) {
      return `${numberPart} LPA`;
    }
    return raw;
  }

  if (/^\d+$/.test(normalized)) {
    return Number(normalized).toLocaleString("en-IN");
  }

  if (/^\d+(\.\d+)?[KMB]$/i.test(normalized)) {
    return normalized.toUpperCase();
  }

  return raw;
};
