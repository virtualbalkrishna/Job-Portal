const STORAGE_KEY = "balay_saved_resumes";

export const getSavedResumes = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveResume = (resume) => {
  const resumes = getSavedResumes();
  const index = resumes.findIndex((r) => r.id === resume.id);
  const entry = { ...resume, updatedAt: new Date().toISOString() };

  if (index >= 0) {
    resumes[index] = entry;
  } else {
    entry.id = resume.id || crypto.randomUUID();
    entry.createdAt = new Date().toISOString();
    resumes.push(entry);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(resumes));
  return entry;
};

export const deleteResume = (id) => {
  const resumes = getSavedResumes().filter((r) => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(resumes));
};

export const getResumeById = (id) =>
  getSavedResumes().find((r) => r.id === id) ?? null;
