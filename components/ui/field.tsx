import { useId, type InputHTMLAttributes, type ReactNode, type Ref, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const control = cn(
  "block w-full min-w-0 max-w-full rounded-chip border border-line bg-card px-3.5 py-[14px] text-base text-ink placeholder:text-ink-soft",
  "outline-none transition-[border-color,box-shadow] duration-200 ease-brand",
  "focus:border-ink focus:shadow-[0_0_0_0.5px_var(--ink)]",
);

function Label({ htmlFor, children, required }: { htmlFor: string; children: ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-sm font-medium text-ink">
      {children}
      {required && <span className="sr-only"> (required)</span>}
    </label>
  );
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  ref?: Ref<HTMLInputElement>;
  label: string;
  hideLabel?: boolean;
  /** Icon shown inside the field on the left (search) or right (calendar). */
  icon?: ReactNode;
  iconSide?: "left" | "right";
};

export function Field({ label, hideLabel, icon, iconSide = "right", className, id, ...props }: FieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className={cn("min-w-0", className)}>
      {hideLabel ? (
        <label htmlFor={inputId} className="sr-only">
          {label}
        </label>
      ) : (
        <Label htmlFor={inputId} required={props.required}>
          {label}
        </Label>
      )}
      <div className="relative min-w-0">
        {icon && (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-muted",
              iconSide === "left" ? "left-3.5" : "right-3.5",
            )}
          >
            {icon}
          </span>
        )}
        <input
          id={inputId}
          className={cn(control, !!icon && (iconSide === "left" ? "pl-10" : "pr-10"))}
          {...props}
        />
      </div>
    </div>
  );
}

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string };

export function TextArea({ label, className, id, rows = 4, ...props }: TextAreaProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className={cn("min-w-0", className)}>
      <Label htmlFor={inputId} required={props.required}>
        {label}
      </Label>
      <textarea id={inputId} rows={rows} className={cn(control, "resize-none leading-snug")} {...props} />
    </div>
  );
}
