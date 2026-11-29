import Link from "next/link";
import { Minus, Plus, Star } from "lucide-react";
import { MAX_QUANTITY } from "@/lib/shop";

export function WaveMark({ small = false }: { small?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={small ? "wavemark small" : "wavemark"}
      viewBox="0 0 38 32"
      fill="none"
    >
      <path
        d="M2 13v6m5-12v17m5-21v25m6-19v14m5-20v26m6-21v16m6-13v9"
        stroke="currentColor"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function Logo() {
  return (
    <Link href="/" aria-label="SONIQ home" className="logo">
      <WaveMark />
      <span>SONIQ</span>
    </Link>
  );
}
export function Stars({ rating }: { rating: number }) {
  return (
    <span className="stars" role="img" aria-label={rating + " out of 5 stars"}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          size={14}
          fill={i < rating ? "currentColor" : "none"}
          strokeWidth={1.5}
        />
      ))}
    </span>
  );
}
export function Stepper({
  value,
  onChange,
  label,
  max = MAX_QUANTITY,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
  max?: number;
}) {
  return (
    <div className="stepper" role="group" aria-label={label + " quantity"}>
      <button
        type="button"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        aria-label={"Decrease " + label + " quantity"}
      >
        <Minus size={15} />
      </button>
      <span aria-live="polite">{value}</span>
      <button
        type="button"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        aria-label={"Increase " + label + " quantity"}
      >
        <Plus size={15} />
      </button>
    </div>
  );
}
export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="section-label">
      <i aria-hidden="true" />
      {children}
    </div>
  );
}
