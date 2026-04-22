import { QBRFormData, CloudInfo, PromptPreview } from "./types";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function fetchClouds(): Promise<Record<string, CloudInfo>> {
  const res = await fetch(`${BASE}/clouds`);
  if (!res.ok) throw new Error("Failed to fetch cloud types");
  return res.json();
}

export async function fetchDemoData(): Promise<QBRFormData> {
  const res = await fetch(`${BASE}/demo-data`);
  if (!res.ok) throw new Error("Failed to fetch demo data");
  return res.json();
}

export async function fetchPromptPreview(data: QBRFormData): Promise<PromptPreview> {
  const res = await fetch(`${BASE}/prompt-preview`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to fetch prompt preview");
  return res.json();
}

export async function streamQBR(
  data: QBRFormData,
  onDelta: (text: string) => void,
  onDone: () => void,
  onError: (err: string) => void
): Promise<void> {
  const res = await fetch(`${BASE}/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const body = await res.text();
    onError(body || "Generation failed");
    return;
  }

  const reader = res.body?.getReader();
  if (!reader) { onError("No response stream"); return; }

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      try {
        const payload = JSON.parse(line.slice(6));
        if (payload.type === "delta") onDelta(payload.text);
        if (payload.type === "done") onDone();
      } catch {
        // malformed SSE line, skip
      }
    }
  }
}
