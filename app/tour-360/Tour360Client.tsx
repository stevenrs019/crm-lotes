"use client";

import { useMemo, useState } from "react";
import type { Lote } from "../types/Lote";
import TourCanvas from "./TourCanvas";
import MobileBottomSheet from "./MobileBottomSheet";
import LotePanelContent from "./LotePanelContent";
import LeadModal from "./LeadModal";

import Title from "../../design-system/components/Title";
import StatusBadge from "../../design-system/components/StatusBadge";

type Props = {
  lotes: Lote[];
};

export default function Tour360Client({ lotes }: Props) {
  const [hoverId, setHoverId] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [leadOpen, setLeadOpen] = useState(false);

  const selected = useMemo(
    () => lotes.find((l) => l.id === selectedId) ?? null,
    [lotes, selectedId]
  );

  const close = () => {
    setLeadOpen(false);
    setSelectedId(null);
  };

  return (
    <main className="relative h-[100svh] w-full overflow-hidden bg-slate-950">
      {/* Fondo full-screen */}
      <div className="absolute inset-0">
        <TourCanvas
          lotes={lotes}
          hoverId={hoverId}
          selectedId={selectedId}
          onHover={setHoverId}
          onSelect={setSelectedId}
          onClear={close} // click fuera = deseleccionar
        />
      </div>

      {/* Desktop: panel overlay a la derecha */}
      <div className="hidden lg:block">
        {selected && (
          <div className="absolute right-10 top-24 z-20 w-[420px] rounded-[28px] bg-white p-7 shadow-2xl">
            {/* Header desktop */}
            <div className="mb-4 flex flex-col gap-4">
              <Title as="h2" className="text-[22px] xl:text-[24px] leading-tight">
                {selected.proyecto} - Bloque {selected.bloque}
              </Title>
              <h3 className="text-[18px] xl:text-[19px] font-semibold text-slate-800 leading-tight">
                Lote - {selected.numero}
              </h3>
            </div>

            <LotePanelContent lote={selected} onLead={() => setLeadOpen(true)} />
          </div>
        )}
      </div>

      {/* Mobile: bottom sheet colapsable */}
      <div className="lg:hidden">
        <MobileBottomSheet
          isOpen={!!selected}
          onClose={close}
          header={({ expanded }) => (
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0 flex flex-col gap-2">
                {/* ✅ Solo este título (sin duplicar abajo) */}
                <Title as="h3" className="text-[18px] font-bold truncate">
                  {selected?.proyecto} - Bloque {selected?.bloque}
                </Title>
                <p className="text-[16px] font-medium text-slate-800 truncate">
                  Lote - {selected?.numero}
                </p>
              </div>

              {/* ✅ Flecha que cambia según estado */}
              <span
                className={[
                  "select-none text-2xl text-slate-400 transition-transform duration-200",
                  expanded ? "rotate-180" : "rotate-0",
                ].join(" ")}
              >
                ⌃
              </span>
            </div>
          )}
        >
          <LotePanelContent lote={selected} onLead={() => setLeadOpen(true)} />
        </MobileBottomSheet>
      </div>

      {selected && (
        <LeadModal
          open={leadOpen}
          onClose={() => setLeadOpen(false)}
          loteId={selected.id}
          numeroLote={selected.numero}
          bloque={selected.bloque}
          proyecto={selected.proyecto}
        />
      )}
    </main>
  );
}