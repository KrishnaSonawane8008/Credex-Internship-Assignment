import React from "react";
import { FileBarChart2 } from "lucide-react";

interface ContentSectionProps {
  children?: React.ReactNode;
  /** Optional header label shown above the report container */
  title?: string;
  /** Optional action (e.g., copy link, export, or reset) aligned top-right */
  actions?: React.ReactNode;
}

const ContentSection: React.FC<ContentSectionProps> = ({
  children,
  title = "Workspace",
  actions,
}) => {
  const hasContent = React.Children.count(children) > 0;

  return (
    <section
      aria-label="Report workspace"
      className="min-h-0 flex-1 overflow-y-auto bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.06),transparent_55%)] px-4 pb-36 pt-6 sm:px-8"
    >
      <div className="mx-auto flex min-h-full max-w-6xl flex-col">
        {/* Subtle workspace header bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {title}
            </h2>
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>

        {/* Main report canvas */}
        {hasContent ? (
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/40 p-4 shadow-xl shadow-black/20 sm:p-6">
            {children}
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/25 px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-emerald-400">
              <FileBarChart2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-4 text-sm font-medium text-slate-200">
              No report generated yet
            </p>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-400">
              Describe your LLM workload in the chat bar below or switch to Form
              mode to calculate model downgrades, caching, batching, routing,
              and Meterline savings.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default ContentSection;
