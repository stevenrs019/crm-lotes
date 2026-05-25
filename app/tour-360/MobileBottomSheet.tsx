"use client";

import { motion, AnimatePresence, PanInfo } from "framer-motion";
import React, { useEffect, useMemo, useRef, useState } from "react";

type HeaderRender = (ctx: { expanded: boolean }) => React.ReactNode;

type Props = {
  isOpen: boolean;
  onClose: () => void;
  header: React.ReactNode | HeaderRender; // ✅ ahora puede ser node o function
  children: React.ReactNode;
};

export default function MobileBottomSheet({
  isOpen,
  onClose,
  header,
  children,
}: Props) {
  const sheetRef = useRef<HTMLDivElement | null>(null);

  const [vh, setVh] = useState(800);
  const [expanded, setExpanded] = useState(false);
  const [sheetH, setSheetH] = useState(520);

  useEffect(() => {
    const update = () => {
      const h = window.visualViewport?.height ?? window.innerHeight;
      setVh(Math.round(h));
    };

    update();
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update);

    return () => {
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, []);

  // Medimos la altura real del contenido del sheet
  useEffect(() => {
    if (!sheetRef.current) return;

    const el = sheetRef.current;
    const ro = new ResizeObserver(() => {
      setSheetH(Math.round(el.getBoundingClientRect().height));
    });

    ro.observe(el);
    setSheetH(Math.round(el.getBoundingClientRect().height));

    return () => ro.disconnect();
  }, [isOpen, expanded]);

  useEffect(() => {
    if (isOpen) setExpanded(false); // abre colapsado
  }, [isOpen]);

  // Ajustes finos:
  const SAFE_BOTTOM = 16;
  const MIN_TOP = Math.round(vh * 0.18);

  // Colapsado: solo header visible (peek)
  const COLLAPSED_PEEK = 150;
  const COLLAPSED_Y = useMemo(() => Math.round(vh - COLLAPSED_PEEK), [vh]);

  // Expandido: calculado para que el contenido entre (sin scroll)
  const EXPANDED_Y = useMemo(() => {
    const y = Math.round(vh - sheetH - SAFE_BOTTOM);
    return Math.max(y, MIN_TOP);
  }, [vh, sheetH, MIN_TOP]);

  const HIDDEN_Y = useMemo(() => Math.round(vh * 1.05), [vh]);

  const currentY = expanded ? EXPANDED_Y : COLLAPSED_Y;

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info;

    // subir => expandir
    if (offset.y < -80 || velocity.y < -600) {
      setExpanded(true);
      return;
    }

    // bajar => colapsar o cerrar
    if (offset.y > 120 || velocity.y > 900) {
      if (expanded) setExpanded(false);
      else onClose();
    }
  };

  // ✅ Render del header (node o function)
  const headerNode = typeof header === "function" ? (header as HeaderRender)({ expanded }) : header;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-40 bg-black/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Sheet */}
          <motion.div
            className="fixed left-0 right-0 z-50"
            style={{ top: 0 }}
            initial={{ y: HIDDEN_Y }}
            animate={{ y: currentY }}
            exit={{ y: HIDDEN_Y }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            drag="y"
            dragConstraints={{ top: EXPANDED_Y, bottom: COLLAPSED_Y }}
            dragElastic={0.1}
            onDragEnd={handleDragEnd}
          >
            <div className="w-full">
              <div
                ref={sheetRef}
                className="rounded-t-[26px] bg-white shadow-[0_-20px_60px_rgba(0,0,0,0.35)]"
              >
                {/* Handle */}
                <div className="cursor-pointer pt-3" onClick={() => setExpanded((v) => !v)}>
                  <div className="mx-auto h-1.5 w-14 rounded-full bg-slate-300" />
                </div>

                {/* Header resumen */}
                <div className="border-b px-5 py-3" onClick={() => setExpanded((v) => !v)}>
                  {headerNode}
                </div>

                {/* Contenido (sin scroll) */}
                <div className="px-5 pt-4 pb-6">{children}</div>

                {/* Safe area bottom */}
                <div className="pb-[max(16px,env(safe-area-inset-bottom))]" />
              </div>

              {/* Relleno blanco abajo para tapar “huecos” */}
              <div className="h-[100vh] bg-white" />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}