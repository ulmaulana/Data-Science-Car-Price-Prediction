import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

export function Button({ className = "", variant = "primary", ...props }: ButtonProps) {
  const variantClass =
    variant === "primary"
      ? "border-primary bg-primary text-white hover:bg-primaryActive"
      : "border-white/80 bg-transparent text-white hover:border-primary hover:text-white";

  return (
    <button
      className={`inline-flex h-12 items-center justify-center whitespace-nowrap border px-8 text-sm font-bold uppercase tracking-[0.14em] transition disabled:cursor-not-allowed disabled:border-mutedDeep disabled:bg-mutedDeep disabled:text-body ${variantClass} ${className}`}
      {...props}
    />
  );
}
