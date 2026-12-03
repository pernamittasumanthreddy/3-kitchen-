export function BrandMark({
  compact = false,
  theme = "light",
}: {
  compact?: boolean;
  theme?: "light" | "dark";
}) {
  const isDark = theme === "dark";

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
          isDark
            ? "border-sage/40 bg-sage/20 backdrop-blur-sm"
            : "border-stoneborder bg-sandstone"
        }`}
      >
        <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="9" height="9" rx="2" fill={isDark ? "#6F9478" : "#4B6B53"} />
          <rect x="15" y="4" width="9" height="9" rx="2" fill="#C25E40" />
          <rect x="4" y="15" width="9" height="9" rx="2" fill="#C48A3A" />
          <path
            d="M16 23C16 18.8 18.8 16 23.5 16C23.5 20.5 20.7 23 16 23Z"
            fill={isDark ? "#6F9478" : "#4B6B53"}
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <span
            className={`font-editorial text-lg font-bold tracking-wider uppercase ${
              isDark ? "text-linen" : "text-espresso"
            }`}
          >
            KitchenMind{" "}
            <span className="italic font-medium text-terracotta">AI</span>
          </span>
          <span
            className={`block text-[10px] font-medium uppercase tracking-[0.22em] ${
              isDark ? "text-linen/65" : "text-oliveink"
            }`}
          >
            Predictive Culinary Ops
          </span>
        </div>
      )}
    </div>
  );
}
