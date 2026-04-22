"use client";

export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
            QBR
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900 leading-none">QBR Generator</h1>
            <p className="text-xs text-gray-500 mt-0.5">AI-Powered Success Plans</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded-full font-medium">
            Claude claude-sonnet-4-6
          </span>
          <span>+ Prompt Caching</span>
        </div>
      </div>
    </header>
  );
}
