"use client";

import { useState, useCallback } from "react";
import Header from "./components/Header";
import WizardForm from "./components/WizardForm";
import QBROutput from "./components/QBROutput";
import PromptPanel from "./components/PromptPanel";
import { QBRFormData, PromptPreview } from "./lib/types";
import { streamQBR, fetchPromptPreview } from "./lib/api";

export default function Home() {
  const [output, setOutput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [promptPreview, setPromptPreview] = useState<PromptPreview | null>(null);
  const [promptLoading, setPromptLoading] = useState(false);
  const [lastForm, setLastForm] = useState<QBRFormData | null>(null);

  const handleGenerate = useCallback(async (form: QBRFormData) => {
    setOutput("");
    setError(null);
    setIsStreaming(true);
    setLastForm(form);
    setPromptPreview(null);

    await streamQBR(
      form,
      (delta) => setOutput((prev) => prev + delta),
      () => setIsStreaming(false),
      (err) => {
        setError(err);
        setIsStreaming(false);
      }
    );
  }, []);

  const handleFetchPrompt = useCallback(async () => {
    if (!lastForm) return;
    setPromptLoading(true);
    try {
      const preview = await fetchPromptPreview(lastForm);
      setPromptPreview(preview);
    } catch {
      // silently fail — not critical
    } finally {
      setPromptLoading(false);
    }
  }, [lastForm]);

  function handleCopy() {
    navigator.clipboard.writeText(output);
  }

  function handleReset() {
    setOutput("");
    setError(null);
    setPromptPreview(null);
    setLastForm(null);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        {/* Hero */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Generate a QBR in seconds
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Powered by Claude claude-sonnet-4-6 with prompt caching — built for Salesforce and Slack Customer Success teams.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-5">
          {/* Left: Form */}
          <div className="space-y-4">
            <WizardForm onGenerate={handleGenerate} isLoading={isStreaming} />

            {/* Prompt transparency — only show after first interaction */}
            {lastForm && (
              <PromptPanel
                preview={promptPreview}
                onFetch={handleFetchPrompt}
                loading={promptLoading}
              />
            )}

            {/* Feature callouts */}
            <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 space-y-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">What this demonstrates</p>
              {[
                "Claude API + server-sent events streaming",
                "Prompt caching on system prompt (cost & latency)",
                "Salesforce & Slack domain knowledge in prompts",
                "Executive-ready document generation",
                "CSM workflow automation (QBR, Success Plans)",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-0.5 text-xs">✓</span>
                  <span className="text-xs text-gray-600">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Output */}
          <div className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
                <strong>Error:</strong> {error}
                <br />
                <span className="text-xs text-red-500">Make sure the backend is running and ANTHROPIC_API_KEY is set.</span>
              </div>
            )}

            <QBROutput
              content={output}
              isStreaming={isStreaming}
              customerName={lastForm?.customer_name ?? ""}
              quarter={lastForm?.quarter ?? ""}
              onCopy={handleCopy}
              onReset={handleReset}
            />
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-gray-400 py-4 border-t border-gray-200">
        Built with Next.js, FastAPI & Claude API — AI-Powered QBR Generator
      </footer>
    </div>
  );
}
