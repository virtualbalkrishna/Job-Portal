/* ============================================================
   StrengthsWeaknessesCard Component
   ============================================================
   Purpose:
     Displays two side-by-side cards listing the candidate's
     strengths (green theme) and weaknesses (red theme).
   
   Props:
     - strengths : array of strings
     - weaknesses: array of strings
   
   Sub-components:
     ListCard - generic card that renders a title + bulleted list
               with styling determined by the "type" prop
   ============================================================ */

/* ListCard: renders a themed card header and a list of items.
   type="strength" -> green tones
   type="weakness" -> red tones */
const ListCard = ({ title, items, type = "strength" }) => {
  if (!items || items.length === 0) return null;
  const colors =
    type === "strength"
      ? {
          bg: "bg-emerald-50",
          border: "border-emerald-200",
          dot: "bg-emerald-500",
          text: "text-emerald-800",
          header: "text-emerald-700",
        }
      : {
          bg: "bg-red-50",
          border: "border-red-200",
          dot: "bg-red-500",
          text: "text-red-800",
          header: "text-red-700",
        };

  return (
    <div className={`rounded-xl border ${colors.border} ${colors.bg} p-5 shadow-sm`}>
      <h3 className={`mb-3 text-sm font-bold uppercase tracking-wider ${colors.header}`}>
        {title}
      </h3>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <span
              className={`mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full ${colors.dot}`}
            />
            <span className={colors.text}>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

/* StrengthsWeaknessesCard: places strengths and weaknesses
   in a responsive 2-column grid. */
const StrengthsWeaknessesCard = ({ strengths = [], weaknesses = [] }) => {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <ListCard title="Strengths" items={strengths} type="strength" />
      <ListCard title="Weaknesses" items={weaknesses} type="weakness" />
    </div>
  );
};

export default StrengthsWeaknessesCard;
