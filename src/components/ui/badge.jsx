import { cn } from "../../lib/utils";

const VARIANT_CLASSES = {
  default:
    "border-transparent bg-[var(--color-foreground)] text-[var(--color-background)]",
  secondary:
    "border-transparent bg-[var(--color-surface)] text-[var(--color-foreground)]",
  destructive: "border-transparent bg-red-600 text-white",
  outline: "border-[var(--color-border)] text-[var(--color-foreground)]",
};

export function Badge({ className, variant = "default", ...props }) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.default,
        className
      )}
      {...props}
    />
  );
}

export default Badge;
