import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

const baseClasses =
  "inline-flex min-h-10 cursor-pointer select-none items-center justify-center gap-2 rounded-[10px] whitespace-nowrap font-semibold leading-none transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-fire text-white shadow-[0_1px_3px_rgba(200,16,46,0.30)] hover:bg-fire-dark active:bg-fire-dark",
  secondary:
    "bg-surface text-ink border border-line shadow-[0_1px_2px_rgba(20,26,24,0.05)] hover:bg-bg-subtle/60 hover:border-ink-muted/40",
  ghost:
    "bg-transparent text-ink-muted hover:bg-bg-subtle hover:text-ink",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-[14px]",
  md: "h-11 px-5 text-[15px]",
  lg: "h-12 px-6 text-[15px]",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    />
  );
}
