"use client";

import { useState, useEffect } from "react";
import { QBRFormData, CloudType, CloudInfo } from "../lib/types";
import { fetchClouds, fetchDemoData } from "../lib/api";

const QUARTERS = ["Q1 2025", "Q2 2025", "Q3 2025", "Q4 2025", "Q1 2026"];
const TIERS = ["Premier", "Signature", "Standard"];

interface Props {
  onGenerate: (data: QBRFormData) => void;
  isLoading: boolean;
}

const EMPTY_FORM: QBRFormData = {
  customer_name: "",
  cloud_type: "sales_cloud",
  quarter: "Q2 2025",
  csm_name: "",
  tier: "Premier",
  metrics: {},
  wins: [""],
  goals: [""],
  open_risks: [""],
  context: "",
};

export default function WizardForm({ onGenerate, isLoading }: Props) {
  const [form, setForm] = useState<QBRFormData>(EMPTY_FORM);
  const [clouds, setClouds] = useState<Record<string, CloudInfo>>({});
  const [step, setStep] = useState(0);
  const [loadingDemo, setLoadingDemo] = useState(false);

  useEffect(() => {
    fetchClouds().then(setClouds).catch(console.error);
  }, []);

  const cloud = clouds[form.cloud_type];

  async function loadDemo() {
    setLoadingDemo(true);
    try {
      const demo = await fetchDemoData();
      setForm(demo);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingDemo(false);
    }
  }

  function updateListItem(field: "wins" | "goals" | "open_risks", idx: number, val: string) {
    const next = [...form[field]];
    next[idx] = val;
    setForm({ ...form, [field]: next });
  }

  function addListItem(field: "wins" | "goals" | "open_risks") {
    setForm({ ...form, [field]: [...form[field], ""] });
  }

  function removeListItem(field: "wins" | "goals" | "open_risks", idx: number) {
    setForm({ ...form, [field]: form[field].filter((_, i) => i !== idx) });
  }

  function updateMetric(key: string, val: string) {
    setForm({ ...form, metrics: { ...form.metrics, [key]: val } });
  }

  const isValid = form.customer_name.trim().length > 0;

  const STEPS = [
    { label: "Customer", icon: "🏢" },
    { label: "Metrics", icon: "📊" },
    { label: "Context", icon: "📝" },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Step nav */}
      <div className="flex border-b border-gray-200">
        {STEPS.map((s, i) => (
          <button
            key={i}
            onClick={() => setStep(i)}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              step === i
                ? "bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <span className="mr-1">{s.icon}</span>
            {s.label}
          </button>
        ))}
      </div>

      <div className="p-5 space-y-4">
        {/* Load demo banner */}
        <div className="flex items-center justify-between bg-indigo-50 rounded-lg px-4 py-2.5">
          <span className="text-sm text-indigo-700">Try a pre-filled demo customer</span>
          <button
            onClick={loadDemo}
            disabled={loadingDemo}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
          >
            {loadingDemo ? "Loading..." : "Load Demo →"}
          </button>
        </div>

        {/* Step 0: Customer basics */}
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name *</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Acme Corp"
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Platform</label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={form.cloud_type}
                  onChange={(e) => setForm({ ...form, cloud_type: e.target.value as CloudType })}
                >
                  {Object.entries(clouds).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quarter</label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={form.quarter}
                  onChange={(e) => setForm({ ...form, quarter: e.target.value })}
                >
                  {QUARTERS.map((q) => <option key={q}>{q}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CSM Name</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Your name"
                  value={form.csm_name}
                  onChange={(e) => setForm({ ...form, csm_name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Success Tier</label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={form.tier}
                  onChange={(e) => setForm({ ...form, tier: e.target.value })}
                >
                  {TIERS.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Metrics */}
        {step === 1 && (
          <div className="space-y-4">
            <p className="text-xs text-gray-500">
              Enter values for {cloud?.label ?? "your platform"}&apos;s key metrics. Leave blank to skip.
            </p>
            {cloud?.key_metrics.map((metric) => (
              <div key={metric}>
                <label className="block text-xs font-medium text-gray-600 mb-1 capitalize">{metric}</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder={`e.g., 342 / 400 (85%)`}
                  value={form.metrics[metric] ?? ""}
                  onChange={(e) => updateMetric(metric, e.target.value)}
                />
              </div>
            ))}

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">This Quarter&apos;s Wins</label>
              {form.wins.map((w, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g., Launched Einstein Activity Capture to 200+ reps"
                    value={w}
                    onChange={(e) => updateListItem("wins", i, e.target.value)}
                  />
                  {form.wins.length > 1 && (
                    <button onClick={() => removeListItem("wins", i)} className="text-gray-400 hover:text-red-400 text-lg px-1">×</button>
                  )}
                </div>
              ))}
              <button onClick={() => addListItem("wins")} className="text-xs text-indigo-600 hover:text-indigo-800">+ Add win</button>
            </div>
          </div>
        )}

        {/* Step 2: Context */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Business Goals</label>
              {form.goals.map((g, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g., Reach 95% user adoption by Q3"
                    value={g}
                    onChange={(e) => updateListItem("goals", i, e.target.value)}
                  />
                  {form.goals.length > 1 && (
                    <button onClick={() => removeListItem("goals", i)} className="text-gray-400 hover:text-red-400 text-lg px-1">×</button>
                  )}
                </div>
              ))}
              <button onClick={() => addListItem("goals")} className="text-xs text-indigo-600 hover:text-indigo-800">+ Add goal</button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Open Risks / Challenges</label>
              {form.open_risks.map((r, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g., 45 users haven't logged in for 30+ days"
                    value={r}
                    onChange={(e) => updateListItem("open_risks", i, e.target.value)}
                  />
                  {form.open_risks.length > 1 && (
                    <button onClick={() => removeListItem("open_risks", i)} className="text-gray-400 hover:text-red-400 text-lg px-1">×</button>
                  )}
                </div>
              ))}
              <button onClick={() => addListItem("open_risks")} className="text-xs text-indigo-600 hover:text-indigo-800">+ Add risk</button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Additional Context</label>
              <textarea
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                placeholder="Any additional background: renewal date, org size, recent leadership changes, etc."
                value={form.context}
                onChange={(e) => setForm({ ...form, context: e.target.value })}
              />
            </div>
          </div>
        )}
      </div>

      <div className="px-5 pb-5 flex items-center gap-3">
        {step > 0 && (
          <button
            onClick={() => setStep(step - 1)}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
          >
            Back
          </button>
        )}
        {step < STEPS.length - 1 ? (
          <button
            onClick={() => setStep(step + 1)}
            className="flex-1 bg-gray-900 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-gray-700 transition-colors"
          >
            Next
          </button>
        ) : (
          <button
            onClick={() => onGenerate(form)}
            disabled={!isValid || isLoading}
            className="flex-1 bg-indigo-600 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? "Generating..." : "Generate QBR"}
          </button>
        )}
      </div>
    </div>
  );
}
