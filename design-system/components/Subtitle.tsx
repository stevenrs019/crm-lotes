"use client";

import React from "react";

type SubtitleSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

type SubtitleProps = {
  children: React.ReactNode;
  as?: keyof React.JSX.IntrinsicElements;
  size?: SubtitleSize | number;
  className?: string;
  tone?: "muted" | "default";
  font?: "primary" | "secondary";
};

const sizeClasses: Record<SubtitleSize, string> = {
  xs: "text-xs",
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
  xl: "text-xl",
  "2xl": "text-2xl",
};

const toneClasses = {
  default: "text-slate-700",
  muted: "text-slate-500",
};

const cn = (...classes: Array<string | undefined | null | false>) =>
  classes.filter(Boolean).join(" ");

export default function Subtitle({
  children,
  as: Component = "p",
  size = "md",
  tone = "muted",
  className,
  font = "primary",
}: SubtitleProps) {
  const isNumber = typeof size === "number";

  return (
    <Component
      className={cn(
        "leading-snug font-medium pt-2 pb-2",
        toneClasses[tone],
        !isNumber ? sizeClasses[size as SubtitleSize] : undefined,
        className
      )}
      style={{
        fontFamily: font === "primary" ? "var(--font-primary)" : "var(--font-secondary)",
        ...(isNumber ? { fontSize: size } : null),
      }}
    >
      {children}
    </Component>
  );
}