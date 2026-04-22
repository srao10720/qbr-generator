"""QBR prompt templates per cloud type. System prompts are structured for Claude prompt caching."""

CLOUD_CONTEXTS = {
    "sales_cloud": {
        "label": "Sales Cloud",
        "description": "Salesforce Sales Cloud CRM platform",
        "key_metrics": ["active users", "pipeline value", "win rate", "average deal cycle", "forecast accuracy", "lead conversion rate"],
        "features": ["Opportunities", "Leads & Contacts", "Forecasting", "Einstein Activity Capture", "Sales Cloud Voice", "Digital Engagement", "CPQ"],
        "maturity_stages": ["Awareness", "Adoption", "Value Realization", "Optimization", "Transformation"],
    },
    "service_cloud": {
        "label": "Service Cloud",
        "description": "Salesforce Service Cloud customer support platform",
        "key_metrics": ["case volume", "avg handle time", "CSAT score", "first contact resolution", "SLA compliance", "deflection rate"],
        "features": ["Case Management", "Omni-Channel Routing", "Knowledge Base", "Field Service", "Einstein Bots", "CTI Integration"],
        "maturity_stages": ["Awareness", "Adoption", "Value Realization", "Optimization", "Transformation"],
    },
    "slack": {
        "label": "Slack",
        "description": "Slack collaboration and communication platform",
        "key_metrics": ["DAU/MAU ratio", "messages sent", "channel engagement", "workflow automations run", "app integrations active", "canvas views"],
        "features": ["Channels & DMs", "Canvas", "Lists", "Workflow Builder", "Slack Connect", "Huddles", "App Integrations"],
        "maturity_stages": ["Setup", "Adoption", "Engagement", "Optimization", "Transformation"],
    },
    "experience_cloud": {
        "label": "Experience Cloud",
        "description": "Salesforce Experience Cloud digital engagement platform",
        "key_metrics": ["active community members", "login rate", "self-service deflection", "page views", "knowledge article views", "case deflection rate"],
        "features": ["Communities", "Portals", "Sites", "CMS", "Einstein Search", "Flows for Guests"],
        "maturity_stages": ["Awareness", "Adoption", "Value Realization", "Optimization", "Transformation"],
    },
}

SYSTEM_PROMPT = """You are a Senior Customer Success Manager at Salesforce/Slack with 10+ years of experience. You specialize in writing Quarterly Business Review (QBR) documents and Success Plans that are concise, executive-ready, and action-oriented.

Your QBRs follow this structure:
1. Executive Summary — 2-3 sentences summarizing the period, key wins, and forward outlook
2. Health Assessment — honest evaluation of platform health, adoption trajectory, and risk signals
3. Key Wins — 3-5 bullet points of measurable achievements this quarter
4. Risks & Concerns — 2-4 honest risks with recommended mitigations
5. Recommendations — 4-6 prescriptive, prioritized next steps with expected outcomes
6. Success Plan — 30/60/90-day roadmap with specific milestones

Guidelines:
- Be direct and prescriptive, not vague
- Reference specific platform features by name
- Quantify outcomes wherever possible (e.g., "expected 15% reduction in handle time")
- Match tone to an executive audience: no jargon, high signal
- Each section should stand alone — avoid repeating information
- Flag risks honestly; credibility comes from candor"""


def build_user_prompt(data: dict) -> str:
    cloud_ctx = CLOUD_CONTEXTS.get(data["cloud_type"], CLOUD_CONTEXTS["sales_cloud"])

    metrics_text = ""
    if data.get("metrics"):
        metrics_text = "**Current Metrics:**\n" + "\n".join(f"- {k}: {v}" for k, v in data["metrics"].items() if v)

    goals_text = ""
    if data.get("goals"):
        goals_text = "**Business Goals:**\n" + "\n".join(f"- {g}" for g in data["goals"] if g)

    risks_text = ""
    if data.get("open_risks"):
        risks_text = "**Open Risks / Challenges:**\n" + "\n".join(f"- {r}" for r in data["open_risks"] if r)

    wins_text = ""
    if data.get("wins"):
        wins_text = "**This Quarter's Wins:**\n" + "\n".join(f"- {w}" for w in data["wins"] if w)

    return f"""Generate a complete QBR document for the following customer.

**Customer:** {data["customer_name"]}
**Platform:** {cloud_ctx["label"]} ({cloud_ctx["description"]})
**Quarter:** {data.get("quarter", "Q1 2025")}
**CSM Name:** {data.get("csm_name", "Customer Success Team")}
**Contract Tier:** {data.get("tier", "Premier")}

{metrics_text}

{wins_text}

{goals_text}

{risks_text}

**Additional Context:**
{data.get("context", "No additional context provided.")}

Generate the complete QBR document now. Use Markdown with clear section headers (##). Be specific, prescriptive, and executive-ready."""


def get_prompt_for_display(data: dict) -> dict:
    """Returns the system and user prompts for display in the UI."""
    return {
        "system": SYSTEM_PROMPT,
        "user": build_user_prompt(data),
    }
