import * as React from "react";
import { cn } from "../../lib/utils";

const VARIANT_CLASSES = {
  default:
    "bg-[var(--color-foreground)] text-[var(--color-background)] hover:opacity-90",
  destructive: "bg-red-600 text-white hover:bg-red-700",
  outline:
    "border border-[var(--color-border)] bg-transparent text-[var(--color-foreground)] hover:bg-[var(--color-surface)]",
  secondary:
    "bg-[var(--color-surface)] text-[var(--color-foreground)] hover:opacity-90",
  ghost:
    "text-[var(--color-foreground)] hover:bg-[var(--color-surface)]",
  link: "text-[var(--color-accent)] underline-offset-4 hover:underline",
};

const SIZE_CLASSES = {
  default: "h-10 px-4 py-2",
  sm: "h-8 rounded-md px-3 text-xs",
  lg: "h-11 rounded-md px-8",
  icon: "h-10 w-10",
};

export const Button = React.forwardRef(function Button(
  { className, variant = "default", size = "default", type = "button", ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.default,
        SIZE_CLASSES[size] || SIZE_CLASSES.default,
        className
      )}
      {...props}
    />
  );
});

export default Button;
