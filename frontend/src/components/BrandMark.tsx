export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-stoneborder bg-sandstone">
        <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="9" height="9" rx="2" fill="#4B6B53" />
          <rect x="15" y="4" width="9" height="9" rx="2" fill="#C25E40" />
          <rect x="4" y="15" width="9" height="9" rx="2" fill="#C48A3A" />
          <path
            d="M16 23C16 18.8 18.8 16 23.5 16C23.5 20.5 20.7 23 16 23Z"
            fill="#4B6B53"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <span className="font-editorial text-lg font-semibold tracking-tight text-espresso">
            KitchenMind
          </span>
          <span className="block text-[11px] font-medium uppercase tracking-widest text-oliveink">
            Culinary Intelligence
          </span>
        </div>
      )}
    </div>
  );
}
