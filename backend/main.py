import os
import json
import asyncio
from typing import AsyncIterator

import anthropic
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from templates import SYSTEM_PROMPT, CLOUD_CONTEXTS, build_user_prompt, get_prompt_for_display

load_dotenv()

app = FastAPI(title="QBR Generator API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://*.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))


class QBRRequest(BaseModel):
    customer_name: str
    cloud_type: str  # sales_cloud | service_cloud | slack | experience_cloud
    quarter: str = "Q2 2025"
    csm_name: str = "Customer Success Team"
    tier: str = "Premier"
    metrics: dict[str, str] = {}
    wins: list[str] = []
    goals: list[str] = []
    open_risks: list[str] = []
    context: str = ""


class PromptPreviewRequest(BaseModel):
    customer_name: str
    cloud_type: str
    quarter: str = "Q2 2025"
    csm_name: str = "Customer Success Team"
    tier: str = "Premier"
    metrics: dict[str, str] = {}
    wins: list[str] = []
    goals: list[str] = []
    open_risks: list[str] = []
    context: str = ""


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/clouds")
def list_clouds():
    return {
        k: {"label": v["label"], "key_metrics": v["key_metrics"], "features": v["features"]}
        for k, v in CLOUD_CONTEXTS.items()
    }


@app.post("/prompt-preview")
def prompt_preview(req: PromptPreviewRequest):
    data = req.model_dump()
    return get_prompt_for_display(data)


async def stream_qbr(data: dict) -> AsyncIterator[str]:
    user_prompt = build_user_prompt(data)

    with client.messages.stream(
        model="claude-sonnet-4-6",
        max_tokens=2048,
        system=[
            {
                "type": "text",
                "text": SYSTEM_PROMPT,
                "cache_control": {"type": "ephemeral"},
            }
        ],
        messages=[{"role": "user", "content": user_prompt}],
    ) as stream:
        for text in stream.text_stream:
            yield f"data: {json.dumps({'type': 'delta', 'text': text})}\n\n"

    yield f"data: {json.dumps({'type': 'done'})}\n\n"


@app.post("/generate")
async def generate_qbr(req: QBRRequest):
    if req.cloud_type not in CLOUD_CONTEXTS:
        raise HTTPException(status_code=400, detail=f"Unknown cloud_type: {req.cloud_type}")

    if not os.getenv("ANTHROPIC_API_KEY"):
        raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY not configured")

    data = req.model_dump()

    return StreamingResponse(
        stream_qbr(data),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


DEMO_DATA = {
    "customer_name": "Acme Corp",
    "cloud_type": "sales_cloud",
    "quarter": "Q2 2025",
    "csm_name": "Jordan Lee",
    "tier": "Signature",
    "metrics": {
        "Active Users": "342 / 400 licensed (85%)",
        "Pipeline Value": "$12.4M",
        "Win Rate": "31% (up from 24% last quarter)",
        "Avg Deal Cycle": "47 days",
        "Forecast Accuracy": "78%",
        "Lead Conversion Rate": "8.2%",
    },
    "wins": [
        "Rolled out Einstein Activity Capture to 200+ reps — 3,200 activities auto-logged",
        "Completed Sales Cloud Voice pilot with 40 SDRs; 22% increase in connect rate",
        "Forecasting accuracy improved 7pp after manager coaching sessions",
    ],
    "goals": [
        "Reach 95% user adoption by end of Q3",
        "Reduce average deal cycle to under 40 days",
        "Launch CPQ for enterprise deals by August",
    ],
    "open_risks": [
        "45 users have not logged in for 30+ days — churn risk on license renewal",
        "CPQ implementation stalled due to incomplete product catalog from RevOps",
    ],
    "context": "Acme Corp is mid-market SaaS company, 400 Sales Cloud licenses. New VP of Sales joined 6 weeks ago. Renewal in November.",
}


@app.get("/demo-data")
def get_demo_data():
    return DEMO_DATA
