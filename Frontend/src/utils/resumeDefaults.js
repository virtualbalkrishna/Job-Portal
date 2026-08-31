export const createEmptyResume = () => ({
  fullName: "",
  title: "",
  email: "",
  phone: "",
  linkedin: "",
  github: "",
  summary: "",
  experience: [
    {
      id: crypto.randomUUID(),
      jobTitle: "",
      company: "",
      location: "",
      startDate: "",
      endDate: "",
      bullets: [""],
    },
  ],
  education: [
    {
      id: crypto.randomUUID(),
      degree: "",
      school: "",
      location: "",
      graduationYear: "",
    },
  ],
  skills: [""],
  certifications: [""],
});

export const sampleResume = () => ({
  fullName: "John Doe",
  title: "Software Engineer",
  email: "john.doe@email.com",
  phone: "+1 (555) 123-4567",
  linkedin: "linkedin.com/in/johndoe",
  github: "github.com/johndoe",
  summary:
    "Results-driven software engineer with 5+ years of experience building scalable web applications. Passionate about clean code, user experience, and delivering high-quality products.",
  experience: [
    {
      id: crypto.randomUUID(),
      jobTitle: "Senior Software Engineer",
      company: "Tech Innovations Inc.",
      location: "San Francisco, CA",
      startDate: "Jan 2020",
      endDate: "Present",
      bullets: [
        "Led development of microservices architecture serving 2M+ daily users",
        "Reduced page load time by 40% through performance optimization",
        "Mentored team of 5 junior developers",
      ],
    },
    {
      id: crypto.randomUUID(),
      jobTitle: "Software Engineer",
      company: "StartupXYZ",
      location: "Remote",
      startDate: "Jun 2017",
      endDate: "Dec 2019",
      bullets: [
        "Built RESTful APIs using Node.js and Express",
        "Implemented CI/CD pipelines with GitHub Actions",
      ],
    },
  ],
  education: [
    {
      id: crypto.randomUUID(),
      degree: "Bachelor of Science in Computer Science",
      school: "University of California",
      location: "Berkeley, CA",
      graduationYear: "2017",
    },
  ],
  skills: ["JavaScript", "React", "Node.js", "Python", "AWS", "Docker"],
  certifications: ["AWS Certified Developer", "Scrum Master"],
});
