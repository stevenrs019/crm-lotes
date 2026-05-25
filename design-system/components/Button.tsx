"use client";

import { branding } from "@/config/branding";

type ButtonProps = {
  children: React.ReactNode;
  onClick?: () => void;
  full?: boolean;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
};

export default function Button({
  children,
  onClick,
  full = false,
  disabled = false,
  type = "submit",
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        width: full ? "100%" : "auto",
        padding: "12px 14px",
        borderRadius: 12,
        border: "none",
        cursor: disabled ? "not-allowed" : "pointer",
        fontWeight: 700,
        opacity: disabled ? 0.6 : 1,

        background: branding.colors.primary,
        color: "white",

        transition: "opacity 0.15s",
      }}
      onMouseOver={(e) => { if (!disabled) e.currentTarget.style.opacity = "0.9"; }}
      onMouseOut={(e) => { if (!disabled) e.currentTarget.style.opacity = "1"; }}
    >
      {children}
    </button>
  );
}
