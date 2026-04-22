"use client";

import { useState } from "react";
import { PromptPreview } from "../lib/types";

interface Props {
  preview: PromptPreview | null;
  onFetch: () => void;
  loading: boolean;
}

export default function PromptPanel({ preview, onFetch, loading }: Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"system" | "user">("system");

  return (
    <div className="border border-gray-200 rounded-xl bg-white overflow-hidden">
      <button
        onClick={() => {
          if (!open && !preview) onFetch();
          setOpen(!open);
        }}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-base">🔍</span>
          <span>View Prompt Engineering</span>
          <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-normal">
            Prompt Caching enabled
          </span>
        </div>
        <span className="text-gray-400">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="border-t border-gray-200">
          <div className="flex border-b border-gray-200">
            {(["system", "user"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-2 text-xs font-medium transition-colors ${
                  tab === t
                    ? "bg-amber-50 text-amber-700 border-b-2 border-amber-500"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {t === "system" ? "System Prompt (Cached)" : "User Prompt"}
              </button>
            ))}
          </div>

          <div className="p-4">
            {loading && <p className="text-xs text-gray-400 italic">Loading prompt preview...</p>}
            {preview && (
              <pre className="text-xs text-gray-600 bg-gray-50 rounded-lg p-3 overflow-auto max-h-64 whitespace-pre-wrap font-mono leading-relaxed">
                {tab === "system" ? preview.system : preview.user}
              </pre>
            )}
            {tab === "system" && preview && (
              <p className="mt-2 text-xs text-amber-600">
                This system prompt is cache-prefixed — Claude reuses it across requests, reducing latency and cost.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
