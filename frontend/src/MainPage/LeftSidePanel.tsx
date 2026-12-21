import React, { useState } from "react";

interface LeftSidePanelProps {
  userName?: string;
  /** Optional slot/container for future report tabs */
  reportsSlot?: React.ReactNode;
}

const LeftSidePanel: React.FC<LeftSidePanelProps> = ({
  userName = "Alex Rivera",
  reportsSlot,
}) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const initial = (userName.trim()[0] || "U").toUpperCase();

  return (
    <>
      {/* Mobile collapsed rail (hidden on lg+) */}
      <aside
        aria-label="Collapsed sidebar rail"
        className="flex h-full w-12 shrink-0 flex-col items-center justify-between border-r border-slate-800 bg-slate-950 py-3 lg:hidden"
      >
        <button
          type="button"
          onClick={() => setIsMobileOpen(true)}
          aria-label="Open reports panel"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-200 transition hover:border-slate-700 hover:bg-slate-800"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>

        <div
          title={userName}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-slate-950"
        >
          {initial}
        </div>
      </aside>

      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Main panel: drawer on mobile, always-open sidebar on lg+ */}
      <aside
        aria-label="Reports sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex h-full w-72 shrink-0 flex-col border-r border-slate-800 bg-slate-950 transition-transform duration-200 lg:static lg:z-auto lg:w-64 lg:translate-x-0 ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Top bar (close button only visible on small screens) */}
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Reports
          </span>
          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            aria-label="Close reports panel"
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Empty container for future generated report tabs */}
        <div className="flex-1 overflow-y-auto px-3 py-3">
          <div data-testid="generated-reports-list" className="space-y-1">
            {reportsSlot}
          </div>
        </div>

        {/* Bottom user section */}
        <div className="flex items-center gap-3 border-t border-slate-800/80 px-4 py-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-slate-950">
            {initial}
          </div>
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-200">
            {userName}
          </span>
          <span
            aria-label="Settings"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </span>
        </div>
      </aside>
    </>
  );
};

export default LeftSidePanel;
