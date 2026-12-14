import { cn } from "@/lib/cn";

export function initials(name: string) {
  const words = name.replace(/&/g, " ").split(/\s+/).filter(Boolean);
  return words
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

type MonogramProps = { name: string; size?: number; className?: string };

export function Monogram({ name, size = 40, className }: MonogramProps) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-card font-semibold text-ink", className)}
    >
      {initials(name)}
    </span>
  );
}
