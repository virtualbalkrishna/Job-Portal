const TECH_KEYWORDS = new Set([
  "javascript","typescript","python","java","c#","c++","csharp","ruby","php","go","golang","rust","swift","kotlin","scala","perl","r","dart","lua","haskell","elixir","clojure",
  "react","reactjs","react.js","angular","angularjs","vue","vuejs","node","nodejs","node.js","express","expressjs","django","flask","spring","springboot","laravel","rails","ruby on rails","asp.net","dotnet","nextjs","next.js","nuxtjs","nuxt.js","svelte","jquery","bootstrap","tailwind","tailwindcss","sass","less","styled-components",
  "mongodb","mysql","postgresql","postgres","sqlite","redis","elasticsearch","mariadb","oracle","sql server","cassandra","firebase","supabase",
  "docker","kubernetes","k8s","aws","azure","gcp","google cloud","digitalocean","heroku","vercel","netlify","git","github","gitlab","bitbucket","jenkins","ci/cd","github actions","gitlab ci","terraform","ansible",
  "html","html5","css","css3","graphql","rest","rest api","api","redux","redux toolkit","mobx","webpack","babel","vite","es6","es6+","es2015","esnext","npm","yarn","pnpm",
  "agile","scrum","jira","confluence","figma","sketch","photoshop","illustrator",
  "machine learning","deep learning","ai","artificial intelligence","data science","tensorflow","pytorch","keras","nlp","computer vision",
  "linux","unix","bash","powershell",
  "react native","flutter","ionic","android","ios","xcode","android studio",
  "selenium","cypress","jest","mocha","chai","jasmine","karma","webdriver","puppeteer",
  "nginx","apache","tomcat","iis","redis","rabbitmq","kafka","graphql","grpc","websocket",
  "matlab","simulink","tableau","power bi","excel","spss","sas",
  "communication","teamwork","leadership","problem solving","time management","critical thinking","project management","analytical",
]);

const normalizeSkill = (s) => {
  return s.toLowerCase().replace(/[^a-z0-9#+]/g, "").trim();
};

const extractSkillsFromText = (text = "") => {
  if (!text) return new Set();
  const found = new Set();
  const lower = text.toLowerCase();
  for (const kw of TECH_KEYWORDS) {
    if (lower.includes(kw.toLowerCase())) {
      found.add(normalizeSkill(kw));
    }
  }
  return found;
};

const calculateSkillsMatch = (candidateSkills, jobRequirements, jobDescription) => {
  const candidateNormals = new Set();
  (candidateSkills || []).forEach((s) => {
    const norm = normalizeSkill(s);
    if (norm.length > 1) candidateNormals.add(norm);
  });

  const extractedFromText = extractSkillsFromText((candidateSkills || []).join(" "));
  extractedFromText.forEach((s) => candidateNormals.add(s));

  const jobNormals = new Set();
  (jobRequirements || []).forEach((r) => {
    const norm = normalizeSkill(r);
    if (norm.length > 1) jobNormals.add(norm);
    const lower = r.toLowerCase();
    for (const kw of TECH_KEYWORDS) {
      if (lower.includes(kw.toLowerCase())) {
        jobNormals.add(normalizeSkill(kw));
      }
    }
  });

  const descSkills = extractSkillsFromText(jobDescription || "");
  descSkills.forEach((s) => jobNormals.add(s));

  const matched = [];
  const missing = [];

  jobNormals.forEach((normJobSkill) => {
    let isMatch = false;
    for (const normCandidateSkill of candidateNormals) {
      if (
        normCandidateSkill === normJobSkill ||
        normCandidateSkill.includes(normJobSkill) ||
        normJobSkill.includes(normCandidateSkill)
      ) {
        isMatch = true;
        break;
      }
    }
    if (isMatch) matched.push(normJobSkill);
    else missing.push(normJobSkill);
  });

  const percentage = jobNormals.size > 0
    ? Math.round((matched.length / jobNormals.size) * 100)
    : 0;

  return { percentage, matched: matched.slice(0, 20), missing: missing.slice(0, 20) };
};

const calculateExperienceMatch = (candidateYears, jobRequiredYears) => {
  const resYears = parseInt(candidateYears, 10) || 0;
  const reqYears = parseInt(jobRequiredYears, 10) || 0;

  if (reqYears === 0) return 100;
  if (resYears >= reqYears) return 100;
  if (resYears >= reqYears * 0.8) return 80;
  if (resYears >= reqYears * 0.6) return 60;
  if (resYears >= reqYears * 0.4) return 40;
  if (resYears >= reqYears * 0.2) return 20;
  return 0;
};

const calculateEducationMatch = (candidateBio, jobRequirements) => {
  const candidateText = (candidateBio || "").toLowerCase();
  const reqText = (jobRequirements || []).join(" ").toLowerCase();

  const eduLevels = [
    "high school", "associate", "bachelor", "b.s.", "btech", "b.e.", "b.a.",
    "master", "m.s.", "mtech", "m.e.", "m.a.",
    "phd", "ph.d.", "doctorate",
  ];

  const allText = candidateText + " " + reqText;

  let hasRelevantEdu = false;
  for (const level of eduLevels) {
    if (allText.includes(level)) {
      hasRelevantEdu = true;
      break;
    }
  }
  if (!hasRelevantEdu) return 50;

  let candidateMaxLevel = 0;
  let reqMaxLevel = 0;

  eduLevels.forEach((level, i) => {
    if (candidateText.includes(level)) candidateMaxLevel = Math.max(candidateMaxLevel, i);
    if (reqText.includes(level)) reqMaxLevel = Math.max(reqMaxLevel, i);
  });

  if (candidateMaxLevel >= reqMaxLevel) return 100;
  if (candidateMaxLevel >= reqMaxLevel - 2) return 70;
  if (candidateMaxLevel > 0) return 40;
  return 0;
};

const extractYearsFromBio = (bio) => {
  if (!bio) return 0;
  const match = bio.match(/(\d+)\+?\s*(?:years|yrs)\s+(?:of\s+)?(?:experience|exp)/i);
  if (match) return parseInt(match[1], 10);
  const yearMatch = bio.match(/(\d+)\+?\s*\+?\s*(?:years|yrs)/i);
  if (yearMatch) return parseInt(yearMatch[1], 10);
  return 0;
};

const generateRecommendation = (matchScore, skillMatchPct, missingSkillsCount) => {
  if (matchScore >= 75 && skillMatchPct >= 70 && missingSkillsCount <= 1) {
    return {
      recommendation: "select",
      reason: "Strong match — candidate meets most requirements with high skill alignment.",
    };
  }
  if (matchScore >= 50 && skillMatchPct >= 40 && missingSkillsCount <= 3) {
    return {
      recommendation: "review",
      reason: "Moderate match — candidate has relevant skills but some gaps to evaluate further.",
    };
  }
  return {
    recommendation: "reject",
    reason: "Low match — candidate lacks key requirements or skills for this position.",
  };
};

export const analyzeCandidateMatch = async (applicant, job) => {
  const profile = applicant.profile || {};
  const candidateSkills = profile.skills || [];
  const bio = profile.bio || "";

  const jobRequirements = job.requirements || [];
  const jobDescription = job.description || "";
  const jobRequiredYears = job.experience || 0;

  const skillResult = calculateSkillsMatch(candidateSkills, jobRequirements, jobDescription);

  const candidateYears = extractYearsFromBio(bio);
  const experienceMatch = calculateExperienceMatch(candidateYears, jobRequiredYears);

  const educationMatch = calculateEducationMatch(bio, jobRequirements);

  const skillWeight = 0.50;
  const experienceWeight = 0.30;
  const educationWeight = 0.20;

  const overallScore = Math.round(
    skillResult.percentage * skillWeight +
    experienceMatch * experienceWeight +
    educationMatch * educationWeight
  );

  const { recommendation, reason } = generateRecommendation(
    overallScore,
    skillResult.percentage,
    skillResult.missing.length
  );

  return {
    matchScore: overallScore,
    recommendation,
    recommendationReason: reason,
    skillMatch: skillResult.percentage,
    experienceMatch,
    educationMatch,
    matchedSkills: skillResult.matched,
    missingSkills: skillResult.missing,
  };
};
