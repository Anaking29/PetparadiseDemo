import { cn } from "@/lib/format";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="#FFBB33" />
      <path d="M50 5c-7 .4-11.6 4.6-12.4 10.6 6.6-.3 11.4-4.4 12.4-10.6Z" fill="#12837A" />
      <g fill="#133F3C">
        <ellipse cx="32" cy="41" rx="11" ry="9.5" />
        <ellipse cx="18.5" cy="29" rx="5" ry="6.5" transform="rotate(-20 18.5 29)" />
        <ellipse cx="27" cy="20.5" rx="5" ry="6.5" transform="rotate(-6 27 20.5)" />
        <ellipse cx="37" cy="20.5" rx="5" ry="6.5" transform="rotate(6 37 20.5)" />
        <ellipse cx="45.5" cy="29" rx="5" ry="6.5" transform="rotate(20 45.5 29)" />
      </g>
    </svg>
  );
}

/**
 * name: el nombre del local (de la planilla). Con dos palabras va todo junto y la segunda en amarillo,
 * como "PetParadise"; si no, se escribe tal cual. Es provisorio, hasta tener el logo del local.
 */
export function Logo({ name, className, compact = false }: { name: string; className?: string; compact?: boolean }) {
  const words = name.trim().split(/\s+/);
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className="size-10 shrink-0 sm:size-11" />
      {!compact && (
        <span className="leading-none">
          <span
            className={cn(
              "block font-display font-bold tracking-tight",
              name.length > 14 ? "text-lg sm:text-xl" : "text-[1.45rem] sm:text-2xl",
            )}
          >
            {words.length === 2 ? (
              <>
                {words[0]}
                <span className="text-mango-300">{words[1]}</span>
              </>
            ) : (
              name
            )}
          </span>
          <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.32em] opacity-80">
            pet shop
          </span>
        </span>
      )}
    </span>
  );
}
