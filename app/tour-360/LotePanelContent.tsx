"use client";

import type { Lote } from "../types/Lote";
import Title from "../../design-system/components/Title";
import StatusBadge from "../../design-system/components/StatusBadge";

export default function LotePanelContent({
  lote,
  onLead,
}: {
  lote: Lote | null;
  onLead: () => void;
}) {
  if (!lote) return <div className="text-slate-600">Seleccioná un lote.</div>;

  return (
    <div className="space-y-6">
      {/* Info */}
      <div className="space-y-2.5 text-slate-700">
        <h3 className="text-[18px] xl:text-[19px] font-semibold text-slate-800">
          Información del lote:
        </h3>

        <p className="text-[17px]">
          Medida: {lote.areaM2 ?? "—"} m²
        </p>

        <p className="text-[17px]">
          Precio: {lote.precioUSD ? `USD ${lote.precioUSD.toLocaleString()}` : "—"}
        </p>

        <div className="pt-2">
          <StatusBadge estado={lote.estado} className="px-5 py-2 text-[16px]" />
        </div>
      </div>

      {/* Imagen/preview */}
      <div className="overflow-hidden rounded-2xl bg-slate-200">
        <div className="relative h-44 w-full bg-emerald-900/20">
          <button className="absolute inset-x-0 top-1/2 mx-auto w-fit -translate-y-1/2 rounded-full bg-slate-900/85 px-6 py-2 text-sm font-semibold text-white">
            Ver lote
          </button>
        </div>
      </div>

      {/* CTA */}
      <button
        className="w-full rounded-2xl px-4 py-4 text-[18px] font-semibold text-white disabled:opacity-40 cursor-pointer" 
        style={{ background: "#6b7a4f" }}
        disabled={lote.estado !== "DISPONIBLE"}
        onClick={onLead}
      >
        Agendar llamada
      </button>
    </div>
  );
}