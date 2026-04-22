"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Props {
  content: string;
  isStreaming: boolean;
  customerName: string;
  quarter: string;
  onCopy: () => void;
  onReset: () => void;
}

export default function QBROutput({ content, isStreaming, customerName, quarter, onCopy, onReset }: Props) {
  const isEmpty = content.trim().length === 0;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200">
        <div>
          <h2 className="text-sm font-semibold text-gray-800">
            {isEmpty ? "QBR Output" : `${customerName} — ${quarter} QBR`}
          </h2>
          {isStreaming && (
            <p className="text-xs text-indigo-500 mt-0.5 animate-pulse">Generating...</p>
          )}
          {!isStreaming && !isEmpty && (
            <p className="text-xs text-green-600 mt-0.5">Generation complete</p>
          )}
        </div>

        {!isEmpty && !isStreaming && (
          <div className="flex gap-2">
            <button
              onClick={onCopy}
              className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Copy Markdown
            </button>
            <button
              onClick={onReset}
              className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
            >
              New QBR
            </button>
          </div>
        )}
      </div>

      {/* Content area */}
      <div className="flex-1 p-6 overflow-auto" style={{ minHeight: "400px" }}>
        {isEmpty && !isStreaming && (
          <div className="flex flex-col items-center justify-center h-full text-center py-16">
            <div className="text-5xl mb-4">📋</div>
            <h3 className="text-lg font-medium text-gray-600 mb-2">Ready to generate</h3>
            <p className="text-sm text-gray-400 max-w-xs">
              Fill in the form on the left and click{" "}
              <span className="font-medium text-indigo-500">Generate QBR</span> to create an
              AI-powered Quarterly Business Review.
            </p>
          </div>
        )}

        {(content || isStreaming) && (
          <article className={`prose max-w-none ${isStreaming && !content.trim().endsWith("\n") ? "streaming-cursor" : ""}`}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
          </article>
        )}
      </div>
    </div>
  );
}
