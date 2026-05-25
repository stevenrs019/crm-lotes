import React from "react";

export type LoteEstado = "DISPONIBLE" | "RESERVADO" | "VENDIDO";

type Props = {
  estado: LoteEstado;
  className?: string;
};

const styles: Record<LoteEstado, { label: string; className: string }> = {
  DISPONIBLE: {
    label: "Disponible",
    className: "bg-emerald-100 text-emerald-800",
  },
  RESERVADO: {
    label: "Reservado",
    className: "bg-amber-100 text-amber-900",
  },
  VENDIDO: {
    label: "Vendido",
    className: "bg-rose-100 text-rose-800",
  },
};

export default function StatusBadge({ estado, className = "" }: Props) {
  const s = styles[estado];

  return (
    <span
      className={[
        "inline-flex items-center rounded-2xl",
        "px-6 py-3 text-[18px] font-semibold leading-none tracking-tight",
        s.className,
        className,
      ].join(" ")}
    >
      {s.label}
    </span>
  );
}