# Resume Analysis Module

## Folder: `resumeanalysis/`

This module provides an AI-powered resume analysis workflow: upload a resume, get an ATS score, skill breakdown, strengths/weaknesses, improvement suggestions, and recommended jobs.

---

### File Structure & Flow

```
User uploads resume
    └── ResumeUpload.jsx  ──>  props.onUpload(file)
              │
              ▼
    ResumeAnalysisPage.jsx  (handles API calls)
              │
              ├── POST /upload  ──>  get analysisId
              ├── POST /analyze ──>  get analysis result
              │
              ▼ (while analyzing)
        AnalysisLoading.jsx  (spinner + step checklist)
              │
              ▼ (analysis complete)
        ┌── AtsScoreCard.jsx           (circular gauge + breakdown bars)
        ├── StrengthsWeaknessesCard.jsx (green/red side-by-side cards)
        ├── SkillsCard.jsx             (grouped skill badges)
        ├── RecommendationsCard.jsx    (numbered improvement tips)
        └── RecommendedJobsCard.jsx    (job matches with Apply button)
```

---

### 1. `ResumeAnalysisPage.jsx` (Main Page)

**Purpose:** Orchestrates the entire workflow — upload, analyze, display results, and manage history.

**State (local):**
| Variable | Type | Description |
|---|---|---|
| `uploading` | boolean | True while the file upload request is in flight |
| `analyses` | array[] | List of past analyses fetched from the API |
| `showHistory` | boolean | Toggles the history panel on/off |

**State (Redux — `resumeSlice`):**
| Variable | Type | Description |
|---|---|---|
| `loading` | boolean | General loading flag (history fetch, etc.) |
| `analyzing` | boolean | True while AI analysis request is active |
| `currentAnalysis` | object/null | The analysis result object |
| `error` | string/null | Error message to display |

**Key Functions:**
| Function | Description |
|---|---|
| `handleUpload(file)` | Uploads file → gets `analysisId` → triggers AI analysis → stores result in Redux |
| `handleRefreshHistory()` | Fetches all past analyses from `GET /analyses` |
| `handleViewAnalysis(analysis)` | Loads a specific past analysis by ID |
| `handleDeleteAnalysis(id)` | Deletes a history entry (with confirmation) |
| `handleNewAnalysis()` | Clears current analysis via `clearAnalysis()` dispatch |

**Sub-components used:**
- `StatusBadge` — Small pill showing status: Pending (yellow), Processing (blue), Completed (green), Failed (red)
- `Navbar`, `Footer` — Page layout
- All result cards (see below)

**API Endpoints:**
| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/upload` | Upload resume file, returns `analysisId` |
| `POST` | `/analyze` | Start AI analysis with the `analysisId` |
| `GET` | `/analyses` | Fetch all past analyses for the user |
| `GET` | `/result/:id` | Fetch a single analysis result by ID |
| `DELETE` | `/analyses/:id` | Delete a specific analysis history |

---

### 2. `ResumeUpload.jsx`

**Purpose:** Drag-and-drop file upload with validation.

**Props:**
| Prop | Type | Description |
|---|---|---|
| `onUpload` | `(file: File) => void` | Callback when user clicks "Upload & Analyze" |
| `uploading` | boolean | Disables the button and shows spinner during upload |

**State:**
| Variable | Type | Description |
|---|---|---|
| `file` | File/null | The selected file |
| `error` | string | Validation error message |

**Validation rules:**
- Accepted types: `application/pdf`, `application/msword`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`
- Max size: 5 MB
- Single file only

**UI States:**
| State | Visual |
|---|---|
| Empty | Dashed dropzone with "Drag & drop" prompt |
| Drag active | Upload icon + "Drop your resume here..." |
| File selected | File card with name, size, Remove button |
| Validation error | Red alert with error message |
| Uploading | Spinner on button, all inputs disabled |

---

### 3. `AnalysisLoading.jsx`

**Purpose:** Animated loading screen shown during AI analysis.

**Sub-component: `LoadingStep`**
| Prop | Type | Description |
|---|---|---|
| `label` | string | Step description |
| `done` | boolean | Shows green checkmark (true) or spinner (false) |

**Progress steps (displayed as a checklist):**
1. ✅ Extracting text from resume
2. ✅ Sending to AI for analysis
3. ⏳ Calculating ATS score
4. ⏳ Finding matching jobs
5. ⏳ Generating recommendations

---

### 4. `AtsScoreCard.jsx`

**Purpose:** Displays overall ATS score with a circular gauge and breakdown bars.

**Props:**
| Prop | Type | Description |
|---|---|---|
| `atsScore` | number (0–100) | Overall compatibility score |
| `atsBreakdown` | object | `{ formatting, keywordOptimization, skills, experience, education, projects }` |

**Sub-components:**

**`CircularScore`** — Animated SVG donut chart
- Radius: 54, stroke: 10
- Animation: strokeDashoffset animates over 1.5s
- Color thresholds:
  - ≥80: Green (#22c55e) — "Excellent"
  - ≥60: Yellow (#eab308) — "Good"
  - ≥40: Orange (#f97316) — "Average"
  - <40: Red (#ef4444) — "Needs Work"

**`ProgressBar`** — Horizontal animated bar for each breakdown item
- Animation: width animates from 0 → value% over 1s (0.3s delay)

---

### 5. `StrengthsWeaknessesCard.jsx`

**Purpose:** Side-by-side cards for strengths (green) and weaknesses (red).

**Props:**
| Prop | Type | Description |
|---|---|---|
| `strengths` | string[] | List of candidate strengths |
| `weaknesses` | string[] | List of candidate weaknesses |

**Sub-component: `ListCard`**
- `type="strength"` → emerald/green theme
- `type="weakness"` → red theme
- Returns null if items array is empty

---

### 6. `SkillsCard.jsx`

**Purpose:** Skills grouped by category with colored badges.

**Props:**
| Prop | Type | Description |
|---|---|---|
| `skills` | object | Keys: `programmingLanguages`, `frameworks`, `libraries`, `databases`, `tools`, `cloud`, `softSkills` |

**Color mapping per category:**
| Category | Color |
|---|---|
| Programming Languages | indigo |
| Frameworks | violet |
| Libraries | cyan |
| Databases | emerald |
| Tools | amber |
| Cloud | rose |
| Soft Skills | gray |

**Behavior:** Returns `null` if all skill arrays are empty.

---

### 7. `RecommendationsCard.jsx`

**Purpose:** Numbered list of AI-generated improvement suggestions.

**Props:**
| Prop | Type | Description |
|---|---|---|
| `recommendations` | string[] | List of suggestions (e.g., "Add more keywords") |

**Visual:** Amber-themed card with lightbulb icon, circular numbered badges (1, 2, 3...).

---

### 8. `RecommendedJobsCard.jsx`

**Purpose:** Shows matching jobs with match percentage, missing skills, and Apply button.

**Props:**
| Prop | Type | Description |
|---|---|---|
| `jobs` | object[] | Array of job objects (see shape below) |

**Job object shape:**
```js
{
  jobId: string,
  title: string,
  company: string,
  location: string,
  salary: string,
  jobType: string,
  matchPercentage: number,
  missingSkills: string[],
  reasons: string[]
}
```

**Sub-component: `MatchBadge`**
- ≥80%: Green
- ≥70%: Blue
- ≥60%: Amber
- <60%: Red

**Behavior:**
- Shows max 5 jobs
- "Apply Now" navigates to `/description/:jobId`
- Missing skills shown as red badges (up to 4, then "+N more")
- Match reasons shown as green badges (up to 2)
- Animated entry with staggered delay (0.1s per item)

---

# Company Map System — How It Works

## Overview

The map system allows companies to display their location on Google Maps. An admin enters a map URL when creating/editing a company, and the system renders it as either a clickable link or an embedded iframe map across the application.

## Data Flow (End-to-End)

```
Admin inputs map URL in CompanySetup form
    │
    ▼
Stored in database as company.mapUrl (string field)
    │
    ▼
Fetched from API → company object includes .mapUrl
    │
    ├──► getCompanyMapUrl(company)      → clickable <a> link
    └──► getCompanyEmbedMapUrl(company) → <iframe> embed src
```

---

## Step 1: Admin Input — `CompanySetup.jsx`

**Form field:** `<Input name="mapUrl" placeholder="e.g. https://share.google/..." />`

The admin pastes a Google Maps URL (any format) into a plain text field.

**Supported input formats (any of these work):**

| Format | Example |
|---|---|
| Google Maps short link | `https://maps.app.goo.gl/abc123` |
| Full place URL | `https://www.google.com/maps/place/CompanyName/@27.71,85.32` |
| Share link with coordinates | `https://maps.google.com/?q=27.7172,85.3240` |
| Embed URL | `https://maps.google.com/maps?q=...&output=embed` |
| Iframe HTML | `<iframe src="https://maps.google.com/maps?q=..."></iframe>` |
| Search query | `https://www.google.com/maps?q=Kathmandu` |
| Plain address text | `Kathmandu, Nepal` (auto-converted) |

**How it's saved:**
```js
const formData = new FormData();
formData.append("mapUrl", input.mapUrl);  // raw string → API → database
```

---

## Step 2: Storage

The `mapUrl` is stored as a **plain string** in the company's database document. It is not processed or validated before storage — the raw value the admin typed is saved as-is.

On the frontend, the company object looks like:
```js
{
  _id: "...",
  name: "Tech Corp",
  location: "Kathmandu, Nepal",
  mapUrl: "https://maps.app.goo.gl/abc123",  // raw admin input
  logo: "...",
  website: "...",
  createdAt: "2025-01-15T00:00:00.000Z"
}
```

---

## Step 3: Processing — `companyUtils.js`

Two utility functions consume `company.mapUrl` and generate appropriate output.

### `getCompanyMapUrl(company)` → Clickable Link

**Used in:** CompanyDetailModal, Description, SavedJobs

**Logic (priority order):**
```
IF company.mapUrl exists          → return as-is (clickable link)
ELSE IF company.name =~ "Rato Bangala" → return hardcoded Google Maps shortlink
ELSE                               → return null (no link shown)
```

**Renders as:** `<a href={mapUrl} target="_blank">📍 Location Name</a>`

### `getCompanyEmbedMapUrl(company)` → Embeddable Iframe src

**Used in:** Description page (inline embedded map)

**Logic (7-step format detection):**

| Step | Input detected | Example input | Converts to |
|---|---|---|---|
| 1 | Already embed URL | `...maps?q=place&output=embed` | Same URL (pass through) |
| 2 | Iframe HTML string | `<iframe src="...embed...">` | Extracts `src` attribute |
| 3 | Place URL | `.../maps/place/Name/@...` | `maps?q=placeName&output=embed` |
| 4 | Has coordinates | `@27.7172,85.3240` | `maps?q=lat,lng&output=embed` |
| 5 | Has `q=` param | `...maps?q=Kathmandu` | `maps?q=query&output=embed` |
| 6 | Plain text (not URL) | `Kathmandu, Nepal` | `maps?q=encodedText&output=embed` |
| 7 | Fallback | company.name + company.location | `maps?q=name+location&output=embed` |

**Renders as:**
```jsx
<iframe
  src={getCompanyEmbedMapUrl(company)}
  title="Company Location Map"
  width="100%"
  height="250"
  style={{ border: 0, borderRadius: 12 }}
  allowFullScreen
  loading="lazy"
/>
```

---

## Step 4: Rendering — 3 Components

### A. `CompanyDetailModal.jsx` (Admin Panel Clickable Link)

**Location:** Location text is wrapped in an `<a>` tag when `getCompanyMapUrl()` returns a value.

```jsx
{company.location && (
  (() => {
    const mapUrl = getCompanyMapUrl(company);
    if (mapUrl) {
      return <a href={mapUrl} target="_blank">📍 {company.location}</a>;
    }
    return <p>📍 {company.location}</p>;  // plain text, no link
  })()
)}
```

### B. `Description.jsx` (Job Details — Clickable Link + Embedded Map)

Two map displays:

1. **Header area** — company name + location as clickable link (same pattern as above)
2. **Embedded Map section** — inline iframe using `getCompanyEmbedMapUrl()`

```jsx
const embedMapUrl = getCompanyEmbedMapUrl(company);
if (!embedMapUrl) return null;  // Hide entire map section if no URL

<iframe src={embedMapUrl} title="Company Location Map" ... />
```

### C. `SavedJobs.jsx` (Saved Jobs — Clickable Link per Company)

Same pattern as CompanyDetailModal — location becomes a clickable link if `getCompanyMapUrl()` returns a value, otherwise plain text.

---

## Summary Table

| Component | Function Used | Output Type | When Hidden |
|---|---|---|---|
| CompanyDetailModal | `getCompanyMapUrl()` | `<a>` link | If no mapUrl AND not Rato Bangala |
| Description (header) | `getCompanyMapUrl()` | `<a>` link | Same as above |
| Description (section) | `getCompanyEmbedMapUrl()` | `<iframe>` embed | If all format detection fails AND no name/location |
| SavedJobs | `getCompanyMapUrl()` | `<a>` link | If no mapUrl AND not Rato Bangala |
