/* ============================================================
   SkillsCard Component
   ============================================================
   Purpose:
     Renders the candidate's skills grouped by category:
     Programming Languages, Frameworks, Libraries, Databases,
     Tools, Cloud, and Soft Skills.
   
   Props:
     - skills : object with array keys like:
         { programmingLanguages: [], frameworks: [], libraries: [],
           databases: [], tools: [], cloud: [], softSkills: [] }
   
   Sub-components:
     SkillGroup - renders a single category title + badge list
   ============================================================ */

/* SkillGroup: displays a category header and its skills as colored badges.
   - color prop selects from a predefined palette (indigo, violet, cyan, etc.) */
const SkillGroup = ({ title, skills, color = "indigo" }) => {
  if (!skills || skills.length === 0) return null;
  const colorMap = {
    indigo: "bg-indigo-100 text-indigo-700",
    violet: "bg-violet-100 text-violet-700",
    cyan: "bg-cyan-100 text-cyan-700",
    emerald: "bg-emerald-100 text-emerald-700",
    amber: "bg-amber-100 text-amber-700",
    rose: "bg-rose-100 text-rose-700",
    gray: "bg-gray-100 text-gray-700",
  };

  return (
    <div className="space-y-2">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
        {title}
      </h4>
      <div className="flex flex-wrap gap-1.5">
        {skills.map((skill, i) => (
          <span
            key={i}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${colorMap[color] || colorMap.indigo}`}
          >
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
};

/* SkillsCard: iterates over the predefined group list and
   renders a SkillGroup for each category that has data. */
const SkillsCard = ({ skills = {} }) => {
  const groups = [
    { title: "Programming Languages", key: "programmingLanguages", color: "indigo" },
    { title: "Frameworks", key: "frameworks", color: "violet" },
    { title: "Libraries", key: "libraries", color: "cyan" },
    { title: "Databases", key: "databases", color: "emerald" },
    { title: "Tools", key: "tools", color: "amber" },
    { title: "Cloud", key: "cloud", color: "rose" },
    { title: "Soft Skills", key: "softSkills", color: "gray" },
  ];

  /* Skip rendering entirely if all categories are empty */
  const hasAny = groups.some((g) => skills[g.key]?.length > 0);
  if (!hasAny) return null;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-500">
        Skills
      </h3>
      <div className="space-y-4">
        {groups.map((g) => (
          <SkillGroup key={g.key} title={g.title} skills={skills[g.key]} color={g.color} />
        ))}
      </div>
    </div>
  );
};

export default SkillsCard;
