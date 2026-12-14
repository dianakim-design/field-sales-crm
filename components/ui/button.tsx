import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "destructive";
type Size = "md" | "sm";

export function buttonClasses(variant: Variant = "primary", className?: string, size: Size = "md") {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-pill font-semibold",
    size === "md" ? "h-[52px] px-6 text-base" : "h-11 px-5 text-[15px]",
    "transition-[transform,opacity] duration-200 ease-brand active:scale-[0.98]",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
    "disabled:pointer-events-none disabled:opacity-40",
    variant === "primary" && "border-[1.5px] border-rose bg-ink text-page shadow-md",
    variant === "secondary" && "border border-line bg-surface text-ink",
    variant === "destructive" && "border-[1.5px] border-rose bg-rose-mist text-rose-deep",
    className,
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size };

export function Button({ variant = "primary", size = "md", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, className, size)} {...props} />;
}
