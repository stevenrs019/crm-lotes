import { branding } from "@/config/branding";

export default function Card({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        background: branding.colors.panel,
        borderRadius: 16,
        padding: 16,
        boxShadow: "0 10px 40px rgba(0,0,0,0.25)",
      }}
    >
      {children}
    </div>
  );
}
