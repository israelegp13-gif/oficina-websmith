export function LogoMark({ size = 26, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 26 26"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d="M13 2L2 24h6l5-11 5 11h6z" fill="currentColor" />
      <path d="M13 15v3M13 20v3" stroke="var(--auto-midnight)" strokeWidth="1.5" />
    </svg>
  );
}

export function Logo({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <span
      className={`flex items-center gap-2.5 ${tone === "light" ? "text-primary-foreground" : "text-foreground"}`}
    >
      <LogoMark />
      <span className="text-[15px] font-bold tracking-[0.12em]">WebSmith</span>
    </span>
  );
}
