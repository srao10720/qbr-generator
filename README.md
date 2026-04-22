# QBR Generator — AI-Powered Success Plans

An AI-powered web application that generates executive-ready **Quarterly Business Review (QBR)** documents and **Success Plans** for Salesforce and Slack customers — in seconds.

Built as a portfolio project for Salesforce Senior Success Guide and Slack Customer Success Manager applications. Demonstrates AI literacy, Salesforce/Slack domain expertise, prompt engineering, and full-stack development.

**Live Demo:** _[Deploy to Vercel + Railway — instructions below]_

---

## Table of Contents

1. [What This Project Is](#what-this-project-is)
2. [Skills Demonstrated](#skills-demonstrated)
3. [Features](#features)
4. [How the AI Works](#how-the-ai-works)
5. [Supported Platforms & Metrics](#supported-platforms--metrics)
6. [Tech Stack](#tech-stack)
7. [Project Structure](#project-structure)
8. [File-by-File Breakdown](#file-by-file-breakdown)
9. [API Reference](#api-reference)
10. [Local Setup](#local-setup)
11. [Environment Variables](#environment-variables)
12. [Deployment](#deployment)
13. [How to Use the App](#how-to-use-the-app)

---

## What This Project Is

In Customer Success roles at Salesforce and Slack, CSMs write **Quarterly Business Reviews (QBRs)** — structured documents shared with executive stakeholders that summarize platform health, wins, risks, and a forward-looking success plan. Writing these takes hours of data gathering and drafting.

This tool automates that workflow:

1. The CSM fills in a 3-step form (customer info → platform metrics → goals and risks)
2. The app sends all context to Claude claude-sonnet-4-6 using a carefully engineered prompt
3. Claude streams back a complete, executive-ready QBR document in real time
4. The CSM can copy it as Markdown and paste directly into Notion, Google Docs, or Confluence

The system prompt encodes real CSM domain knowledge — each platform (Sales Cloud, Service Cloud, Slack, Experience Cloud) has its own set of relevant metrics, features, and maturity stages built in.

---

## Skills Demonstrated

| Skill | How It Shows Up |
|---|---|
| **AI literacy** | Integrates Claude API with streaming output, prompt caching, and structured prompts |
| **Prompt engineering** | Role-specific system prompt, structured user prompt, transparent prompt display in UI |
| **Salesforce domain knowledge** | Templates for Sales Cloud, Service Cloud, Experience Cloud with platform-specific metrics and features |
| **Slack platform expertise** | Slack-specific template with adoption metrics: DAU/MAU, Canvas usage, Workflow Builder, Slack Connect |
| **CSM workflow automation** | QBR structure matches real deliverables CSMs produce (exec summary, health, wins, risks, 30/60/90 plan) |
| **Customer health assessment** | Metrics-driven input maps to the "org health assessment" and "maturity roadmap" responsibilities in the JD |
| **Full-stack development** | Next.js 14 (App Router) frontend + Python FastAPI backend, TypeScript throughout |
| **Server-sent events (SSE)** | Streaming token-by-token output using ReadableStream API on the frontend and FastAPI StreamingResponse |

---

## Features

### Input Wizard (3 steps)

**Step 1 — Customer:**
- Customer name (required)
- Platform selection: Sales Cloud, Service Cloud, Slack, or Experience Cloud
- Quarter selector: Q1 2025 through Q1 2026
- CSM name and Success Tier (Standard / Premier / Signature)

**Step 2 — Metrics:**
- Platform-specific metric fields — each cloud type shows its own relevant KPIs
- This quarter's wins — dynamic list, add/remove items
- All fields are optional; blank ones are excluded from the prompt

**Step 3 — Context:**
- Business goals — dynamic list
- Open risks and challenges — dynamic list
- Free-text additional context (renewal date, org changes, stakeholder info, etc.)

### Demo Mode
- "Load Demo →" button pre-fills the entire form with a realistic Acme Corp (Sales Cloud) scenario
- Includes 6 metrics, 3 wins, 3 goals, 2 risks, and context about a new VP and November renewal
- Lets reviewers test the app end-to-end without entering any data

### Live Streaming Output
- QBR text streams token-by-token directly from Claude — no waiting for the full document
- Animated cursor appears while generation is in progress
- React Markdown renders headers, bullet points, and bold text as the content arrives

### Prompt Transparency Panel
- After generating a QBR, a collapsible panel appears: "View Prompt Engineering"
- Shows two tabs: **System Prompt (Cached)** and **User Prompt**
- Explains that the system prompt uses Claude's prompt caching feature
- Intended to show technical interviewers the engineering behind the tool

### Copy as Markdown
- "Copy Markdown" button copies the raw generated text to clipboard
- Paste directly into Notion, Google Docs, Confluence, or any Markdown editor

### Reset / New QBR
- "New QBR" button clears output and resets state for the next customer

---

## How the AI Works

### Model
Claude `claude-sonnet-4-6` via the Anthropic Python SDK (`anthropic==0.40.0`)

### Streaming
The backend uses `client.messages.stream(...)` from the Anthropic SDK. Each text chunk is wrapped in a Server-Sent Event (SSE) frame:

```
data: {"type": "delta", "text": "## Executive Summary\n\n"}
data: {"type": "delta", "text": "Acme Corp had a strong Q2..."}
data: {"type": "done"}
```

The frontend reads these with the browser's `ReadableStream` API — no WebSocket or third-party streaming library needed.

### Prompt Caching
The system prompt (1,111 characters) is sent with `"cache_control": {"type": "ephemeral"}`:

```python
system=[
    {
        "type": "text",
        "text": SYSTEM_PROMPT,
        "cache_control": {"type": "ephemeral"},
    }
]
```

Claude caches this prompt for 5 minutes. Repeated requests within that window reuse the cached version, reducing both latency and cost. This is especially useful in a team setting where multiple CSMs generate QBRs in quick succession.

### System Prompt
The system prompt instructs Claude to act as a Senior CSM with 10+ years of experience. It defines a strict 6-section QBR structure:

1. **Executive Summary** — 2-3 sentences: period overview, key wins, forward outlook
2. **Health Assessment** — honest platform health, adoption trajectory, risk signals
3. **Key Wins** — 3-5 measurable achievements (quantified)
4. **Risks & Concerns** — 2-4 honest risks with recommended mitigations
5. **Recommendations** — 4-6 prescriptive, prioritized next steps with expected outcomes
6. **Success Plan** — 30/60/90-day roadmap with specific milestones

Guidelines baked into the prompt:
- Be direct and prescriptive, not vague
- Reference specific platform features by name (e.g., "Einstein Activity Capture", "Workflow Builder")
- Quantify outcomes where possible ("expected 15% reduction in handle time")
- Match tone to executive audience — no jargon, high signal
- Flag risks honestly — credibility comes from candor

### User Prompt
The user prompt is built dynamically from form data (`templates.py: build_user_prompt()`). It includes:
- Customer name, platform label, quarter, CSM name, tier
- Metrics as a formatted bullet list (blank fields excluded)
- Wins, goals, and risks as bullet lists
- Free-text context block

---

## Supported Platforms & Metrics

### Sales Cloud
**Key metrics tracked:** Active users, pipeline value, win rate, average deal cycle, forecast accuracy, lead conversion rate

**Platform features referenced in outputs:** Opportunities, Leads & Contacts, Forecasting, Einstein Activity Capture, Sales Cloud Voice, Digital Engagement, CPQ

**Maturity stages:** Awareness → Adoption → Value Realization → Optimization → Transformation

---

### Service Cloud
**Key metrics tracked:** Case volume, avg handle time, CSAT score, first contact resolution, SLA compliance, deflection rate

**Platform features referenced:** Case Management, Omni-Channel Routing, Knowledge Base, Field Service, Einstein Bots, CTI Integration

**Maturity stages:** Awareness → Adoption → Value Realization → Optimization → Transformation

---

### Slack
**Key metrics tracked:** DAU/MAU ratio, messages sent, channel engagement, workflow automations run, app integrations active, canvas views

**Platform features referenced:** Channels & DMs, Canvas, Lists, Workflow Builder, Slack Connect, Huddles, App Integrations

**Maturity stages:** Setup → Adoption → Engagement → Optimization → Transformation

---

### Experience Cloud
**Key metrics tracked:** Active community members, login rate, self-service deflection, page views, knowledge article views, case deflection rate

**Platform features referenced:** Communities, Portals, Sites, CMS, Einstein Search, Flows for Guests

**Maturity stages:** Awareness → Adoption → Value Realization → Optimization → Transformation

---

## Tech Stack

### Backend
| Package | Version | Purpose |
|---|---|---|
| `fastapi` | 0.115.6 | Web framework, REST API |
| `uvicorn[standard]` | 0.32.1 | ASGI server |
| `anthropic` | 0.40.0 | Claude API SDK (streaming + caching) |
| `python-dotenv` | 1.0.1 | Load `.env` file for API key |
| `pydantic` | 2.10.3 | Request validation models |
| `sse-starlette` | 2.1.3 | Server-sent event helpers |

### Frontend
| Package | Version | Purpose |
|---|---|---|
| `next` | 14.x | React framework (App Router) |
| `react` | 18.x | UI library |
| `typescript` | 5.x | Type safety |
| `tailwindcss` | 3.x | Utility CSS |
| `react-markdown` | latest | Render Claude's Markdown output |
| `remark-gfm` | latest | GitHub Flavored Markdown support (tables, strikethrough) |
| `lucide-react` | latest | Icon library |

---

## Project Structure

```
qbr-generator/
│
├── README.md                        # This file
│
├── backend/                         # Python FastAPI server
│   ├── main.py                      # App entry point, all API endpoints
│   ├── templates.py                 # Prompt templates, cloud contexts, demo data
│   ├── requirements.txt             # Python dependencies
│   ├── .env                         # Your API key (gitignored)
│   ├── .env.example                 # Template — copy to .env
│   ├── .gitignore
│   └── .venv/                       # Python virtual environment (gitignored)
│
└── frontend/                        # Next.js 14 app
    ├── app/
    │   ├── layout.tsx               # Root layout, metadata
    │   ├── page.tsx                 # Main page — orchestrates all state
    │   ├── globals.css              # Tailwind base + custom prose styles
    │   │
    │   ├── components/
    │   │   ├── Header.tsx           # Top navbar with logo and model badge
    │   │   ├── WizardForm.tsx       # 3-step input form with demo loader
    │   │   ├── QBROutput.tsx        # Streaming markdown output panel
    │   │   └── PromptPanel.tsx      # Collapsible prompt transparency panel
    │   │
    │   └── lib/
    │       ├── api.ts               # All API calls + SSE streaming client
    │       └── types.ts             # Shared TypeScript types
    │
    ├── .env.local                   # NEXT_PUBLIC_API_URL (points to backend)
    ├── next.config.mjs
    ├── tailwind.config.ts
    ├── tsconfig.json
    └── package.json
```

---

## File-by-File Breakdown

### `backend/templates.py`

The core of the AI logic. Contains:

- **`CLOUD_CONTEXTS`** — A dictionary keyed by cloud type (`sales_cloud`, `service_cloud`, `slack`, `experience_cloud`). Each entry defines the label, description, key metrics, platform features, and maturity stages for that product. This powers the metric fields in the frontend form and enriches the generated QBR with accurate platform knowledge.

- **`SYSTEM_PROMPT`** — The fixed instruction to Claude. Defines its persona (Senior CSM), the exact 6-section QBR structure it must follow, and writing guidelines (directness, quantification, executive tone, candor on risks). This prompt is cache-controlled so Claude reuses it across requests.

- **`build_user_prompt(data)`** — Takes the form submission dict and constructs the user message. Filters out blank fields so empty metrics don't appear in the prompt. Returns a structured Markdown-formatted message.

- **`get_prompt_for_display(data)`** — Returns both prompts as plain text for the frontend's transparency panel.

---

### `backend/main.py`

FastAPI application with 5 endpoints:

- **`GET /health`** — Returns `{"status": "ok"}`. Used to confirm the server is running.

- **`GET /clouds`** — Returns the list of supported cloud types with their labels, key metrics, and features. Called by the frontend on load to populate the Platform dropdown and metric fields.

- **`GET /demo-data`** — Returns a pre-built realistic customer scenario (Acme Corp, Sales Cloud, Signature tier) with 6 metrics, 3 wins, 3 goals, and 2 risks. Used by the "Load Demo" button.

- **`POST /prompt-preview`** — Accepts the same payload as `/generate` but returns the constructed system and user prompts as JSON instead of calling Claude. Used by the prompt transparency panel.

- **`POST /generate`** — The main endpoint. Accepts customer data, builds the prompt, calls `client.messages.stream(...)` with prompt caching enabled, and streams back SSE frames. Each frame is `data: {"type": "delta", "text": "..."}`. Final frame is `data: {"type": "done"}`.

CORS is configured to allow `http://localhost:3000` and `https://*.vercel.app`.

---

### `frontend/app/page.tsx`

The top-level page component. Owns all shared state:

- `output` — accumulated generated text (grows as SSE deltas arrive)
- `isStreaming` — boolean, true while Claude is generating
- `error` — error message string if generation fails
- `promptPreview` — cached prompt preview object (fetched lazily when panel opens)
- `lastForm` — the most recently submitted form data (used to fetch prompt preview)

Passes `onGenerate` down to `WizardForm` and renders `QBROutput` and `PromptPanel` alongside it. Error state shows a styled banner with instructions to check the API key.

---

### `frontend/app/components/WizardForm.tsx`

The 3-step input form. Key behaviors:

- On mount, calls `GET /clouds` and stores the result to populate the Platform dropdown and metric fields dynamically
- Step 0 (Customer): name, platform, quarter, CSM name, tier
- Step 1 (Metrics): dynamically renders one input per metric in `cloud.key_metrics`. Also renders the wins list with add/remove controls
- Step 2 (Context): goals list, risks list, and a free-text context textarea
- "Load Demo" button calls `GET /demo-data` and replaces the entire form state
- Generate button is disabled unless `customer_name` is non-empty, and shows "Generating..." while `isLoading` is true
- Navigation is non-linear — tab headers let you jump to any step at any time

---

### `frontend/app/components/QBROutput.tsx`

The right-panel output display:

- Shows an empty state with instructions when no content exists yet
- Renders `content` through `ReactMarkdown` with `remark-gfm` for proper Markdown formatting (headers, bullets, bold)
- Adds `streaming-cursor` class while streaming, which shows an animated block cursor via CSS `::after`
- Shows the customer name and quarter in the panel header once generation starts
- Copy button uses `navigator.clipboard.writeText(output)` — no dependencies
- Reset button calls `onReset` to clear all output state and prompt preview

---

### `frontend/app/components/PromptPanel.tsx`

Collapsible panel that appears after the first generation:

- Closed by default — opening it for the first time triggers a `POST /prompt-preview` call
- Two tabs: **System Prompt (Cached)** and **User Prompt**
- System prompt tab shows a note explaining prompt caching
- Content rendered in a monospace `<pre>` block with scroll — preserves whitespace and formatting
- Intended to show technical interviewers exactly how the AI is being instructed

---

### `frontend/app/lib/api.ts`

All communication with the backend:

- **`fetchClouds()`** — `GET /clouds`
- **`fetchDemoData()`** — `GET /demo-data`
- **`fetchPromptPreview(data)`** — `POST /prompt-preview`
- **`streamQBR(data, onDelta, onDone, onError)`** — `POST /generate`. Reads the SSE stream using `res.body.getReader()`. Buffers incomplete lines across chunks, splits on `\n`, parses each `data: {...}` frame, and dispatches to the appropriate callback. Handles `type: delta` and `type: done` events.

Base URL is read from `process.env.NEXT_PUBLIC_API_URL` with a fallback to `http://localhost:8000`.

---

### `frontend/app/lib/types.ts`

Shared TypeScript types:

```typescript
CloudType = "sales_cloud" | "service_cloud" | "slack" | "experience_cloud"

QBRFormData = {
  customer_name: string
  cloud_type: CloudType
  quarter: string
  csm_name: string
  tier: string
  metrics: Record<string, string>   // key = metric name, value = user input
  wins: string[]
  goals: string[]
  open_risks: string[]
  context: string
}

PromptPreview = { system: string; user: string }
```

---

## API Reference

All endpoints served from `http://localhost:8000` (or your Railway URL in production).

### `GET /health`
```json
{ "status": "ok" }
```

### `GET /clouds`
```json
{
  "sales_cloud": {
    "label": "Sales Cloud",
    "key_metrics": ["active users", "pipeline value", "win rate", ...],
    "features": ["Opportunities", "Einstein Activity Capture", ...]
  },
  ...
}
```

### `GET /demo-data`
Returns a complete `QBRFormData` object pre-filled with Acme Corp (Sales Cloud, Signature tier).

### `POST /prompt-preview`
**Request body:** Same as `/generate`

**Response:**
```json
{
  "system": "You are a Senior Customer Success Manager...",
  "user": "Generate a complete QBR document for the following customer..."
}
```

### `POST /generate`
**Request body:**
```json
{
  "customer_name": "Acme Corp",
  "cloud_type": "sales_cloud",
  "quarter": "Q2 2025",
  "csm_name": "Jordan Lee",
  "tier": "Signature",
  "metrics": {
    "active users": "342 / 400 (85%)",
    "win rate": "31%"
  },
  "wins": ["Launched Einstein Activity Capture to 200+ reps"],
  "goals": ["Reach 95% adoption by Q3"],
  "open_risks": ["45 users inactive for 30+ days"],
  "context": "Renewal in November. New VP of Sales joined 6 weeks ago."
}
```

**Response:** `text/event-stream`
```
data: {"type": "delta", "text": "## Executive Summary\n\n"}
data: {"type": "delta", "text": "Acme Corp closed Q2 with..."}
...
data: {"type": "done"}
```

---

## Local Setup

### Prerequisites
- Python 3.11+
- Node.js 18+
- An Anthropic API key (get one at [console.anthropic.com](https://console.anthropic.com))

### 1. Clone and set up the backend

```bash
cd qbr-generator/backend

# Create and activate virtual environment
python3 -m venv .venv
source .venv/bin/activate          # Mac/Linux
# .venv\Scripts\activate           # Windows

# Install dependencies
pip install -r requirements.txt

# Set up your API key
cp .env.example .env
# Open .env and set: ANTHROPIC_API_KEY=sk-ant-...

# Start the backend server
uvicorn main:app --reload --port 8000
```

Backend is now running at `http://localhost:8000`. Visit `http://localhost:8000/docs` for the auto-generated FastAPI Swagger UI.

### 2. Set up the frontend

```bash
cd qbr-generator/frontend

npm install

# .env.local is already configured:
# NEXT_PUBLIC_API_URL=http://localhost:8000

npm run dev
```

Frontend is now running at `http://localhost:3000`.

### 3. Verify everything works

```bash
# Check backend health
curl http://localhost:8000/health
# → {"status":"ok"}

# Check cloud types load
curl http://localhost:8000/clouds | python3 -m json.tool

# Check demo data
curl http://localhost:8000/demo-data | python3 -m json.tool
```

Then open `http://localhost:3000`, click "Load Demo →", go to step 3, and hit "Generate QBR".

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key. Get one at [console.anthropic.com](https://console.anthropic.com). Never commit this file. |

### Frontend (`frontend/.env.local`)

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the FastAPI backend. `http://localhost:8000` for local development. Set to your Railway URL in production. |

---

## Deployment

### Backend → Railway

1. Go to [railway.app](https://railway.app) and create a new project
2. Connect your GitHub repo
3. Set the **root directory** to `backend/`
4. Railway will detect Python. Add a start command if needed:
   ```
   uvicorn main:app --host 0.0.0.0 --port $PORT
   ```
5. Add environment variable: `ANTHROPIC_API_KEY` = your key
6. Deploy. Note the public Railway URL (e.g., `https://qbr-backend.up.railway.app`)

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) and import your GitHub repo
2. Set the **root directory** to `frontend/`
3. Framework preset: **Next.js** (auto-detected)
4. Add environment variable:
   - `NEXT_PUBLIC_API_URL` = your Railway backend URL
5. Deploy

### Update CORS for production

In `backend/main.py`, add your Vercel domain to the CORS `allow_origins` list:

```python
allow_origins=[
    "http://localhost:3000",
    "https://*.vercel.app",
    "https://your-custom-domain.com",   # add this if using a custom domain
],
```

---

## How to Use the App

1. **Open the app** at `http://localhost:3000` (or your Vercel URL)
2. **Step 1 — Customer:** Enter the customer name, select their platform, pick the quarter, and fill in your name and their tier
3. **Step 2 — Metrics:** Enter current metric values (or click "Load Demo →" at any step to pre-fill everything)
4. **Step 3 — Context:** Add business goals, open risks, and any free-text context (renewal date, stakeholder changes, etc.)
5. **Click "Generate QBR"** — Claude streams the document in real time on the right panel
6. **After generation:** Click "View Prompt Engineering" to see the system and user prompts sent to Claude
7. **Click "Copy Markdown"** to copy the QBR and paste it into Notion, Confluence, or Google Docs
8. **Click "New QBR"** to start over for the next customer
