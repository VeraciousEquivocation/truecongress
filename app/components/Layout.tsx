import type { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
  sidebar?: ReactNode;
}

export function Layout({ children, sidebar }: LayoutProps) {
  return (
    <div className="min-h-screen bg-[#06090f] text-slate-100 flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-350 h-[min(85vh,700px)] grid grid-cols-1 lg:grid-cols-2 gap-px bg-slate-800/20 border border-slate-800/50 rounded-4xl lg:rounded-[40px] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)]">
        {/* LEFT PANE: Bill Voting - independent scroll */}
        {sidebar && (
          <section className="relative flex flex-col p-6 md:p-10 lg:p-12 bg-gradient-to-br from-[#0d121d] to-[#080b14] overflow-hidden">
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              {sidebar}
            </div>
          </section>
        )}

        {/* RIGHT PANE: Alignment Results - independent scroll */}
        <section
          className={`flex flex-col p-6 md:p-10 lg:p-12 bg-[#090d16] ${sidebar ? "border-t lg:border-t-0 lg:border-l border-white/5" : ""} overflow-hidden`}
        >
          {/* Header */}
          <div className="flex items-center gap-3 mb-6 shrink-0">
            <div className="flex items-center justify-center w-8 h-8 bg-cyan-500/10 rounded-lg border border-cyan-500/20">
              <svg
                className="w-4 h-4 text-cyan-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h1 className="text-lg font-bold text-white">
              Congress Alignment Tracker
            </h1>
          </div>

          {/* Main Content - scrollable area */}
          <div className="flex-1 overflow-y-auto custom-scrollbar min-h-0">
            {children}
          </div>
        </section>
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      `,
        }}
      />
    </div>
  );
}
