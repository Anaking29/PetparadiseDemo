"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/format";

export function QuantityStepper({
  value,
  onChange,
  max,
  size = "md",
  label = "Cantidad",
}: {
  value: number;
  onChange: (value: number) => void;
  max: number;
  size?: "sm" | "md";
  label?: string;
}) {
  const button = cn(
    "grid place-items-center text-brand-700 transition hover:bg-brand-50 disabled:text-gray-300 disabled:hover:bg-transparent",
    size === "sm" ? "size-8" : "size-10",
  );
  return (
    <div className="inline-flex items-center rounded-xl border border-black/10 bg-white" role="group" aria-label={label}>
      <button type="button" className={cn(button, "rounded-l-xl")} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Restar uno">
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <span className={cn("grow text-center font-extrabold tabular-nums", size === "sm" ? "w-7 text-sm" : "w-8")} aria-live="polite">
        {value}
      </span>
      <button type="button" className={cn(button, "rounded-r-xl")} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Sumar uno">
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
