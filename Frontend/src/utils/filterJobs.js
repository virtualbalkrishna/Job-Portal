const INDUSTRY_KEYWORDS = {
  IT: [
    "software",
    "developer",
    "engineer",
    "programmer",
    "frontend",
    "backend",
    "fullstack",
    "mern",
    "data science",
    "devops",
    "cloud",
    "react",
    "node",
    "python",
    "java",
  ],
  Engineering: ["engineer", "engineering", "mechanical", "civil", "electrical"],
  Management: ["manager", "management", "mba", "operations"],
  Finance: ["finance", "accountant", "accounting", "banking", "analyst"],
  Education: ["teacher", "tutor", "professor", "education", "instructor", "yoga"],
  Healthcare: ["health", "nurse", "doctor", "medical", "hospital", "pharma"],
  Hospitality: ["hotel", "hospitality", "chef", "restaurant", "tourism"],
  Marketing: ["marketing", "seo", "digital marketing", "brand"],
  Sales: ["sales", "business development"],
  "Customer Service": ["customer service", "support", "call center"],
  "Human Resources": ["hr", "human resources", "recruiter"],
  Operations: ["operations", "supply chain", "logistics"],
  Logistics: ["logistics", "warehouse", "supply chain"],
  Construction: ["construction", "site engineer", "civil"],
  Agriculture: ["agriculture", "farming", "agri"],
  Manufacturing: ["manufacturing", "production", "factory"],
  Energy: ["energy", "power", "renewable"],
  Telecommunications: ["telecom", "network"],
  Media: ["media", "journalism", "content writer"],
  Entertainment: ["entertainment", "film", "music", "game"],
};

const parseSalaryToLpa = (salary) => {
  const raw = String(salary ?? "").trim().replace(/,/g, "");
  if (!raw) return null;

  const upper = raw.toUpperCase();
  if (upper.includes("LPA")) {
    const num = parseFloat(upper.replace(/LPA/i, ""));
    return Number.isNaN(num) ? null : num;
  }

  const num = parseFloat(raw);
  if (Number.isNaN(num)) return null;

  if (num >= 100000) return num / 100000;
  if (num >= 1000) return num / 100000;
  if (num <= 100) return num;

  return num / 100000;
};

const matchesExperience = (jobExperience, filterLabel) => {
  if (!filterLabel) return true;

  const years = Number(jobExperience);
  if (Number.isNaN(years)) return false;

  switch (filterLabel) {
    case "Fresher":
      return years === 0;
    case "0-3 years":
      return years >= 0 && years <= 3;
    case "3-5 years":
      return years > 3 && years <= 5;
    case "5-10 years":
      return years > 5 && years <= 10;
    case "10+ years":
      return years > 10;
    default:
      return true;
  }
};

const matchesSalaryRange = (salary, rangeLabel) => {
  if (!rangeLabel) return true;

  const lpa = parseSalaryToLpa(salary);
  if (lpa === null) return false;

  switch (rangeLabel) {
    case "0-5 LPA":
      return lpa >= 0 && lpa <= 5;
    case "5-10 LPA":
      return lpa > 5 && lpa <= 10;
    case "10-15 LPA":
      return lpa > 10 && lpa <= 15;
    case "15-20 LPA":
      return lpa > 15 && lpa <= 20;
    case "20+ LPA":
      return lpa > 20;
    default:
      return true;
  }
};

const matchesIndustry = (job, industry) => {
  if (!industry) return true;

  const text = [
    job?.title,
    job?.description,
    ...(job?.requirements || []),
    job?.company?.name,
    job?.company?.description,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (text.includes(industry.toLowerCase())) return true;

  const keywords = INDUSTRY_KEYWORDS[industry] || [industry.toLowerCase()];
  return keywords.some((keyword) => text.includes(keyword));
};

export const filterJobs = (jobs, filters = {}) => {
  const { location = "", industry = "", experience = "", salaryRange = "" } = filters;

  if (!location && !industry && !experience && !salaryRange) {
    return jobs;
  }

  return jobs.filter((job) => {
    const locationMatch =
      !location ||
      job?.location?.toLowerCase().includes(location.toLowerCase());

    return (
      locationMatch &&
      matchesIndustry(job, industry) &&
      matchesExperience(job?.experience, experience) &&
      matchesSalaryRange(job?.salary, salaryRange)
    );
  });
};
