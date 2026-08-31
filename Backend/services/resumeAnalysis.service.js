import { GoogleGenerativeAI } from "@google/generative-ai";
import { PDFParse } from "pdf-parse";
import { extractRawText } from "mammoth";
import { Job } from "../models/job.model.js";

let _genAI = null;
const getGenAI = () => {
  if (!_genAI) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "your_gemini_api_key_here") {
      _genAI = new GoogleGenerativeAI(key);
    }
  }
  return _genAI;
};

export const extractTextFromBuffer = async (buffer, mimetype) => {
  const uint8 = new Uint8Array(buffer);
  if (mimetype === "application/pdf") {
    const instance = new PDFParse(uint8);
    await instance.load();
    const result = await instance.getText();
    return result?.text || "";
  }
  if (
    mimetype ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mimetype === "application/msword"
  ) {
    const result = await extractRawText({ buffer });
    return result.value;
  }
  throw new Error("Unsupported file type. Only PDF and DOCX are supported.");
};

const ANALYSIS_PROMPT = `You are an expert ATS resume analyzer and career coach. Analyze the following resume text and return ONLY valid JSON with no markdown, no code fences, no explanations.

Return this exact JSON structure:
{
  "fullName": "Candidate's full name extracted from resume header",
  "summary": "3-5 sentence professional summary",
  "atsScore": <number 0-100>,
  "atsBreakdown": {
    "formatting": <number 0-100>,
    "keywordOptimization": <number 0-100>,
    "skills": <number 0-100>,
    "experience": <number 0-100>,
    "education": <number 0-100>,
    "projects": <number 0-100>
  },
  "careerLevel": "Entry/Junior/Mid/Senior/Lead/Executive",
  "strengths": ["strength1","strength2","strength3","strength4","strength5"],
  "weaknesses": ["weakness1","weakness2","weakness3"],
  "skills": {
    "programmingLanguages": ["lang1","lang2"],
    "frameworks": ["fw1","fw2"],
    "libraries": ["lib1","lib2"],
    "databases": ["db1","db2"],
    "tools": ["tool1","tool2"],
    "cloud": ["cloud1","cloud2"],
    "softSkills": ["skill1","skill2"]
  },
  "missingSkills": ["skill1","skill2","skill3"],
  "experience": { "years": "X", "rating": "Excellent/Good/Average/Poor" },
  "education": ["degree1","degree2"],
  "certifications": ["cert1","cert2"],
  "projects": ["project1","project2"],
  "recommendations": ["rec1","rec2","rec3","rec4","rec5","rec6","rec7","rec8","rec9","rec10"]
}

ATS Scoring Rules:
- formatting (0-100): check proper section headings, consistent fonts, bullet points, no tables/graphics, clean layout
- keywordOptimization (0-100): industry keywords present, action verbs, role-specific terms
- skills (0-100): relevant technical skills present, both hard and soft skills
- experience (0-100): years of experience, measurable achievements, career progression
- education (0-100): degrees listed, institutions, graduation years, relevant coursework
- projects (0-100): project descriptions, technologies used, outcomes
- overall atsScore = weighted average of all categories

Career Level Rules:
- Entry: 0-2 years, internships
- Junior: 1-3 years
- Mid: 3-5 years
- Senior: 5-8 years
- Lead: 8+ years with leadership
- Executive: 10+ years with strategic leadership

Strengths should focus on: technical skills, communication, leadership, project complexity, experience depth

Weaknesses should identify: missing sections (GitHub, LinkedIn, Portfolio), few projects, weak keywords, no certifications, formatting issues

Recommendations must be 10 actionable suggestions for improvement.

Return ONLY the JSON.`;

const fallbackAnalysis = (text) => {
  const wordCount = text.split(/\s+/).length;
  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text);

  /* Extract candidate name: try "Name: ..." label first, then first
     capitalized line before email/phone, then first 2-3 words of resume */
  let fullName = "";
  const nameLabelMatch = text.match(/(?:name\s*[:;]\s*)([A-Za-z\s.'-]+)/im);
  if (nameLabelMatch) {
    fullName = nameLabelMatch[1].trim();
  }
  if (!fullName) {
    const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
    for (const line of lines) {
      const words = line.split(/\s+/);
      if (words.length >= 2 && words.length <= 5 &&
          /^[A-Z]/.test(line) && !/[a-z]{2,}@/.test(line) &&
          !/^[A-Z\s]{10,}$/.test(line) && !/^(http|www|@)/i.test(line)) {
        fullName = line;
        break;
      }
    }
  }
  if (!fullName) {
    const firstLines = text.replace(/\r/g, "").split("\n").filter(l => l.trim()).slice(0, 3);
    for (const line of firstLines) {
      const words = line.trim().split(/\s+/);
      if (words.length >= 2 && words.length <= 4 && /^[A-Z][a-z]/.test(line.trim())) {
        fullName = line.trim();
        break;
      }
    }
  }
  fullName = fullName.replace(/[|•\-–—/*"']/g, "").trim();
  if (fullName.length > 50) fullName = "";
  const hasPhone = /[\+]?[\d\s\-\(\)]{7,}/.test(text);
  const hasLinkedin = /linkedin\.com/i.test(text);
  const hasGithub = /github\.com/i.test(text);
  const hasSummary = /summary|profile|about\s+me/i.test(text);
  const hasExperience = /experience|work\s+history|employment/i.test(text);
  const hasEducation = /education|university|college|degree|bachelor|master/i.test(text);
  const hasSkills = /skills|technologies|proficien/i.test(text);
  const hasCertifications = /certification|certified|certificate/i.test(text);
  const hasProjects = /projects|portfolio/i.test(text);
  const hasBullets = /•|\*|\d+\.\s+\w/.test(text);
  const hasMetrics = /\d+%|\d+x|\$\d+/.test(text);

  const techSkills = ["javascript","python","java","react","node","mongodb","sql","aws","docker","git","html","css","typescript","angular","vue","express","django","flask","postgresql","mysql","redis","kubernetes","linux","api","rest","graphql"];
  const foundSkills = techSkills.filter(s => new RegExp(s, "i").test(text));

  let score = 50;
  if (hasEmail) score += 5;
  if (hasPhone) score += 3;
  if (hasLinkedin) score += 4;
  if (hasGithub) score += 3;
  if (hasSummary) score += 5;
  if (hasExperience) score += 8;
  if (hasEducation) score += 7;
  if (hasSkills) score += 8;
  if (hasCertifications) score += 5;
  if (hasProjects) score += 5;
  if (hasBullets) score += 5;
  if (hasMetrics) score += 5;
  if (wordCount > 200) score += 5;
  if (wordCount > 400) score += 3;
  if (foundSkills.length > 5) score += 8;
  else if (foundSkills.length > 2) score += 4;
  score = Math.min(Math.max(score, 0), 100);

  const fmtScore = Math.min(Math.round(score * 1.1), 100);
  const kwScore = Math.min(Math.round(score * 0.9) + (foundSkills.length > 3 ? 10 : 0), 100);
  const skScore = Math.min(Math.round((foundSkills.length / 10) * 100), 100);
  const expScore = hasExperience ? 70 + (hasBullets ? 15 : 0) + (hasMetrics ? 15 : 0) : 30;
  const eduScore = hasEducation ? 80 : 20;
  const projScore = hasProjects ? 70 + (hasGithub ? 15 : 0) : 30;

  const yearsMatch = text.match(/(\d+)\+?\s*(?:years|yrs)/i);
  const expYears = yearsMatch ? yearsMatch[1] : (hasExperience ? "2" : "0");

  let level = "Entry";
  const y = parseInt(expYears, 10);
  if (y >= 10) level = "Executive";
  else if (y >= 8) level = "Lead";
  else if (y >= 5) level = "Senior";
  else if (y >= 3) level = "Mid";

  const strengths = [];
  if (hasExperience) strengths.push("Work experience section present with clear job history");
  if (hasEducation) strengths.push("Educational background clearly listed");
  if (foundSkills.length > 3) strengths.push(`Strong technical skill set: ${foundSkills.slice(0,5).join(", ")}`);
  if (hasBullets) strengths.push("Uses bullet points for better readability and ATS parsing");
  if (hasMetrics) strengths.push("Includes measurable achievements with metrics");
  if (hasSummary) strengths.push("Professional summary provides quick overview");
  if (wordCount > 300) strengths.push("Comprehensive resume with sufficient detail");

  const weaknesses = [];
  if (!hasLinkedin) weaknesses.push("LinkedIn profile URL missing — recruiters expect this");
  if (!hasGithub && foundSkills.some(s => ["javascript","python","java","react","node","typescript"].includes(s)))
    weaknesses.push("GitHub profile not found — important for tech roles");
  if (!hasCertifications) weaknesses.push("No certifications listed — consider adding relevant ones");
  if (!hasMetrics) weaknesses.push("No measurable achievements or metrics — add numbers and percentages");
  if (foundSkills.length < 3) weaknesses.push("Few technical skills detected — expand your skills section");
  if (wordCount < 150) weaknesses.push("Resume is too short — add more detail about experience and projects");
  if (!hasSummary) weaknesses.push("No professional summary — add a 3-5 line career objective");
  if (!hasProjects) weaknesses.push("No projects section — showcase your work");

  const missingSkills = ["teamwork","communication","problem-solving","leadership","time management"].filter(s => !text.toLowerCase().includes(s));

  const recommendations = [
    hasLinkedin ? "" : "Add your LinkedIn profile URL to your contact section",
    hasGithub ? "" : "Add your GitHub profile link if applying for technical roles",
    hasCertifications ? "" : "List relevant certifications to boost credibility",
    hasMetrics ? "" : "Add measurable achievements (%, $, time saved) to each experience entry",
    foundSkills.length > 5 ? "" : "Expand your technical skills section with more relevant technologies",
    hasSummary ? "" : "Write a 3-5 sentence professional summary at the top",
    hasBullets ? "" : "Convert paragraph descriptions into bullet points for better ATS parsing",
    hasProjects ? "" : "Add a projects section with technologies used and outcomes",
    "Tailor your resume keywords to match job descriptions you're applying for",
    "Use action verbs (led, developed, implemented, optimized) to start each bullet point",
  ].filter(Boolean);

  return {
    fullName,
    summary: hasSummary
      ? "The resume contains a professional summary section. Consider refining it with specific achievements, years of experience, and career goals aligned with your target roles."
      : "Add a professional summary at the top of your resume (3-5 sentences) highlighting your experience, key skills, and career objectives.",
    atsScore: score,
    atsBreakdown: {
      formatting: fmtScore,
      keywordOptimization: kwScore,
      skills: skScore,
      experience: Math.min(expScore, 100),
      education: eduScore,
      projects: projScore,
    },
    careerLevel: level,
    strengths: strengths.slice(0, 5),
    weaknesses: weaknesses.slice(0, 5),
    skills: {
      programmingLanguages: foundSkills.filter(s => ["javascript","python","java","typescript","html","css","sql"].includes(s)),
      frameworks: foundSkills.filter(s => ["react","angular","vue","express","django","flask","node"].includes(s)),
      libraries: [],
      databases: foundSkills.filter(s => ["mongodb","mysql","postgresql","redis","sql"].includes(s)),
      tools: foundSkills.filter(s => ["docker","kubernetes","git","linux","api"].includes(s)),
      cloud: foundSkills.filter(s => ["aws","azure","gcp","cloud"].includes(s)),
      softSkills: [],
    },
    missingSkills,
    experience: { years: expYears, rating: hasMetrics ? "Good" : "Average" },
    education: hasEducation ? ["Education listed in resume"] : [],
    certifications: hasCertifications ? ["Certifications listed in resume"] : [],
    projects: hasProjects ? ["Projects listed in resume"] : [],
    recommendations: recommendations.slice(0, 10),
  };
};

export const analyzeResumeWithAI = async (text) => {
  const ai = getGenAI();
  if (!ai) {
    return fallbackAnalysis(text);
  }

  const model = ai.getGenerativeModel({ model: "gemini-2.0-flash" });

  const result = await model.generateContent([
    { text: ANALYSIS_PROMPT },
    { text: `RESUME TEXT:\n${text}` },
  ]);

  const response = result.response;
  let raw = response.text();

  raw = raw.replace(/```json\s*/gi, "").replace(/```\s*$/gi, "").trim();

  const parsed = JSON.parse(raw);
  return parsed;
};

const TECH_KEYWORDS = new Set([
  "javascript","typescript","python","java","c#","c++","csharp","ruby","php","go","golang","rust","swift","kotlin","scala","perl","r","dart","lua","haskell","elixir","clojure",
  "react","reactjs","react.js","angular","angularjs","vue","vuejs","node","nodejs","node.js","express","expressjs","django","flask","spring","springboot","laravel","rails","ruby on rails","asp.net","dotnet","nextjs","next.js","nuxtjs","nuxt.js","svelte","jquery","bootstrap","tailwind","tailwindcss","sass","less","styled-components",
  "mongodb","mysql","postgresql","postgres","sqlite","redis","elasticsearch","mariadb","oracle","sql server","cassandra","firebase","supabase",
  "docker","kubernetes","k8s","aws","azure","gcp","google cloud","digitalocean","heroku","vercel","netlify","git","github","gitlab","bitbucket","jenkins","ci/cd","github actions","gitlab ci","terraform","ansible",
  "html","html5","css","css3","graphql","rest","rest api","api","redux","redux toolkit","mobx","webpack","babel","vite","es6","es6+","es2015","esnext","npm","yarn","pnpm",
  "agile","scrum","jira","confluence","figma","sketch","photoshop","illustrator",
  "machine learning","deep learning","ai","artificial intelligence","data science","tensorflow","pytorch","keras","nlp","computer vision",
  "git","github","docker","kubernetes","aws","azure","gcp","jenkins","ci/cd","terraform","ansible","linux","unix","bash","powershell",
  "agile","scrum","jira","confluence","postman","swagger","figma","sketch","adobe xd",
  "c++","c#","objective-c","assembly","haskell","lisp","prolog","sql","nosql",
  "react native","flutter","ionic","android","ios","xcode","android studio",
  "selenium","cypress","jest","mocha","chai","jasmine","karma","webdriver","puppeteer",
  "nginx","apache","tomcat","iis","redis","rabbitmq","kafka","graphql","grpc","websocket",
  "matlab","simulink","tableau","power bi","excel","spss","sas",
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

const calculateSkillMatch = (resumeSkills, jobRequirements, jobDescription) => {
  if (!resumeSkills) return { percentage: 0, missing: [] };

  const allResumeSkills = new Set();
  Object.values(resumeSkills).forEach((arr) => {
    if (Array.isArray(arr)) {
      arr.forEach((s) => allResumeSkills.add(normalizeSkill(s)));
    }
  });

  const jobSkillNormals = new Set();

  (jobRequirements || []).forEach((r) => {
    const norm = normalizeSkill(r);
    if (norm.length > 1) jobSkillNormals.add(norm);
    const lower = r.toLowerCase();
    for (const kw of TECH_KEYWORDS) {
      if (lower.includes(kw.toLowerCase())) {
        jobSkillNormals.add(normalizeSkill(kw));
      }
    }
  });

  const descSkills = extractSkillsFromText(jobDescription);
  descSkills.forEach((s) => jobSkillNormals.add(s));

  const matched = [];
  const missing = [];
  jobSkillNormals.forEach((normJobSkill) => {
    let isMatch = false;
    for (const normResumeSkill of allResumeSkills) {
      if (
        normResumeSkill === normJobSkill ||
        normResumeSkill.includes(normJobSkill) ||
        normJobSkill.includes(normResumeSkill)
      ) {
        isMatch = true;
        break;
      }
    }
    if (isMatch) matched.push(normJobSkill);
    else missing.push(normJobSkill);
  });

  const score =
    jobSkillNormals.size > 0
      ? Math.round((matched.length / jobSkillNormals.size) * 50)
      : 0;

  return { percentage: Math.min(score, 50), missing: missing.slice(0, 10) };
};

const calculateExperienceMatch = (resumeExpYears, jobExpRequired) => {
  if (!resumeExpYears || !jobExpRequired) return 20;
  const resYears = parseInt(resumeExpYears, 10) || 0;
  const reqYears = parseInt(jobExpRequired, 10) || 0;
  if (resYears >= reqYears) return 20;
  if (resYears >= reqYears * 0.7) return 15;
  if (resYears >= reqYears * 0.4) return 10;
  return 5;
};

const calculateEducationMatch = (resumeEducation, jobRequirements) => {
  if (!resumeEducation || resumeEducation.length === 0) return 0;
  if (!jobRequirements || jobRequirements.length === 0) return 15;

  const eduText = resumeEducation.join(" ").toLowerCase();
  const reqText = jobRequirements.join(" ").toLowerCase();

  const keywords = [
    "bachelor",
    "master",
    "phd",
    "b.s.",
    "m.s.",
    "ph.d.",
    "degree",
    "btech",
    "mtech",
    "b.e.",
    "m.e.",
    "b.a.",
    "m.a.",
  ];
  const hasKeywordInReq = keywords.some((k) => reqText.includes(k));
  if (!hasKeywordInReq) return 15;

  const eduLevels = [
    "high school",
    "associate",
    "bachelor",
    "master",
    "phd",
    "doctorate",
  ];
  let resumeMaxLevel = 0;
  let reqMaxLevel = 0;

  eduLevels.forEach((level, i) => {
    if (eduText.includes(level)) resumeMaxLevel = Math.max(resumeMaxLevel, i);
    if (reqText.includes(level)) reqMaxLevel = Math.max(reqMaxLevel, i);
  });

  if (resumeMaxLevel >= reqMaxLevel) return 15;
  if (resumeMaxLevel >= reqMaxLevel - 1) return 10;
  return 5;
};

const calculateKeywordMatch = (resumeText, jobDescription, jobRequirements) => {
  if (!resumeText) return 0;
  const resumeKeywords = extractSkillsFromText(resumeText);
  const allJobText = [jobDescription || "", ...(jobRequirements || [])].join(" ");
  const jobKeywords = extractSkillsFromText(allJobText);

  if (jobKeywords.size === 0) return 15;

  const matched = [...jobKeywords].filter((k) => resumeKeywords.has(k));
  return Math.min(Math.round((matched.length / jobKeywords.size) * 15), 15);
};

export const matchResumeToJobs = async (resumeText, resumeSkills, resumeEducation, resumeExpYears) => {
  const jobs = await Job.find({}).populate("company").lean();

  if (!jobs || jobs.length === 0) return [];

  const matches = [];

  for (const job of jobs) {
    const company = job.company || {};

    const skillResult = calculateSkillMatch(
      resumeSkills,
      job.requirements,
      job.description
    );

    const expMatch = calculateExperienceMatch(
      resumeExpYears,
      job.experience
    );

    const eduMatch = calculateEducationMatch(
      resumeEducation,
      job.requirements
    );

    const keywordMatch = calculateKeywordMatch(
      resumeText,
      job.description,
      job.requirements
    );

    const totalMatch = skillResult.percentage + expMatch + eduMatch + keywordMatch;

    const reasons = [];
    if (skillResult.percentage > 30) reasons.push("Strong skill alignment");
    else if (skillResult.percentage > 15)
      reasons.push("Partial skill match");
    else reasons.push("Limited skill overlap");

    if (expMatch >= 15) reasons.push("Experience level matches");
    else if (expMatch >= 10) reasons.push("Close experience match");
    else reasons.push("Experience gap");

    if (eduMatch >= 10) reasons.push("Education requirements met");

    if (totalMatch > 35) {
      matches.push({
        jobId: job._id,
        title: job.title,
        company: company.name || "Unknown",
        companyLogo: company.logo || "",
        location: job.location || "",
        salary: job.salary || "",
        jobType: job.jobType || "",
        matchPercentage: Math.round(totalMatch),
        missingSkills: skillResult.missing,
        reasons,
      });
    }
  }

  matches.sort((a, b) => b.matchPercentage - a.matchPercentage);

  return matches.slice(0, 10);
};
