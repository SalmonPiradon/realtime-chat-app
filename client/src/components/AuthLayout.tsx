import type { ReactNode } from "react";

function MessageIcon({ size, color }: { size: number; color: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

const FEATURES = [
  "Instant messages powered by SignalR",
  "Polls and events your team can vote on",
  "See who's online at a glance",
];

function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-bg">
      <aside className="hidden min-[900px]:flex w-[620px] shrink-0 flex-col bg-primary px-16 pb-12 pt-14 text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-sm bg-white">
            <MessageIcon size={18} color="#4F46E5" />
          </div>
          <span className="text-h2 font-semibold">Huddle</span>
        </div>

        <div className="flex-1" />

        <h2 className="text-display font-bold text-white">Chat with your team in real time.</h2>
        <p className="mt-6 text-body text-brand-muted">
          Rooms, live messages, polls and events - all in one place.
        </p>

        <ul className="mt-6 flex list-none flex-col gap-3.5 p-0">
          {FEATURES.map((text) => (
            <li key={text} className="flex items-center gap-3 font-medium">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-[14px] bg-check">
                <CheckIcon />
              </span>
              {text}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-col gap-3 rounded-md bg-surface p-5 shadow-lg">
          <div className="flex items-start gap-2.5">
            <div className="size-8 shrink-0 rounded-full bg-[#fce7f3] text-center text-caption font-medium leading-8 text-[#db2777]">
              MT
            </div>
            <div>
              <div className="mb-1 flex items-center gap-2">
                <span className="text-caption font-medium text-text">Mint</span>
                <span className="text-caption text-subtle">12:04 PM</span>
              </div>
              <div className="rounded-[4px_16px_16px_16px] bg-bubble-other px-3.5 py-2.5 text-body text-text">
                Pizza or Som Tam today?
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1">
            <div className="rounded-[16px_4px_16px_16px] bg-primary px-3.5 py-2.5 text-body text-white">
              Let's vote!
            </div>
            <div className="flex gap-1.5 text-caption text-subtle">
              <span>12:05 PM</span>
              <span>Seen</span>
            </div>
          </div>
        </div>

        <div className="flex-1" />

        <p className="text-caption text-brand-muted">© 2026 Huddle - C# portfolio project</p>
      </aside>

      <main className="flex flex-1 items-center justify-center p-6">
        <div className="flex w-full max-w-[440px] flex-col gap-[18px] rounded-lg border border-border bg-surface p-10 shadow-md">
          {children}
        </div>
      </main>
    </div>
  );
}

export default AuthLayout;
