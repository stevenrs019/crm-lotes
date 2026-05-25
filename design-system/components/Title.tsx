import React from "react";

type Props = {
  as?: "h1" | "h2" | "h3" | "p" | "span";
  children: React.ReactNode;
  className?: string;
  font?: "primary" | "secondary"; // ✅ nuevo
};

export default function Title({
  as = "h2",
  children,
  className = "",
  font = "primary",
}: Props) {
  const Tag = as;

  return (
    <Tag
      className={`text-[26px] text-black leading-[1.1] font-semibold tracking-[-0.02em] ${className}`}
      style={{
        fontFamily:
          font === "primary"
            ? "var(--font-primary)"
            : "var(--font-secondary)",
      }}
    >
      {children}
    </Tag>
  );
}