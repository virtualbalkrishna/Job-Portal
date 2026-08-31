# Resume Templates

Place your 10 ATS-friendly MS Word (.docx) templates in this folder.

## Required file names

| File | Template |
|------|----------|
| `classic-blue.docx` | Classic Blue |
| `modern-two-column.docx` | Modern Two-Column |
| `clean-minimal.docx` | Clean Minimal |
| `professional-serif.docx` | Professional Serif |
| `executive.docx` | Executive |
| `simple-ats.docx` | Simple ATS |
| `bold-header.docx` | Bold Header |
| `sidebar-pro.docx` | Sidebar Pro |
| `elegant-traditional.docx` | Elegant Traditional |
| `compact-clean.docx` | Compact Clean |

## Placeholder tags for docxtemplater

Use these tags in your Word documents (Insert → Quick Parts or type directly):

### Basic fields
- `{fullName}` — Full name
- `{title}` — Job title / headline
- `{email}` — Email address
- `{phone}` — Phone number
- `{linkedin}` — LinkedIn URL
- `{github}` — GitHub URL
- `{contactLine}` — All contact info joined with " | "
- `{summary}` — Professional summary paragraph

### Skills & certifications
- `{skills}` — Comma-separated skills list
- `{#skillsList}{skill}{/skillsList}` — Loop for individual skills
- `{certifications}` — Comma-separated certifications
- `{#certificationsList}{cert}{/certificationsList}` — Loop for certifications

### Experience (loop)
```
{#experience}
{jobTitle}
{company} | {location}
{dateRange}
{#bullets}• {text}
{/bullets}
{/experience}
```

### Education (loop)
```
{#education}
{degree}
{school} | {location}
{graduationYear}
{/education}
```

Once you add the .docx files here, users can edit resumes in the browser and download filled Word documents.
