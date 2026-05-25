"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, Menu, Home, MapPin, Orbit, Trees } from "lucide-react";
import colors from "../theme/colors";

type MenuItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
};

type MobileMenuProps = {
  logoText?: string;
};

export default function MobileMenu({ logoText = "LOGO" }: MobileMenuProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const items: MenuItem[] = useMemo(
    () => [
      { label: "Inicio", href: "/", icon: <Home size={18} /> },
      { label: "Ubicación", href: "/ubicacion", icon: <MapPin size={18} /> },
      { label: "Recorrido 360", href: "/recorrido-360", icon: <Orbit size={18} /> },
      { label: "Lotes disponibles", href: "/tour-360", icon: <Trees size={18} /> },
    ],
    []
  );

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Abrir menú"
        onClick={() => setOpen(true)}
        className="fixed left-4 top-4 z-[60] inline-flex h-12 w-12 items-center justify-center rounded-xl shadow-md active:scale-[0.98] cursor-pointer"
        style={{
          backgroundColor: colors.menu.triggerBg,
          color: colors.menu.triggerText,
        }}
      >
        <Menu />
      </button>

      {open ? (
        <div className="fixed inset-0 z-[70]">
          <button
            aria-label="Cerrar menú (overlay)"
            onClick={() => setOpen(false)}
            className="absolute inset-0"
            style={{ backgroundColor: colors.menu.overlayBg }}
          />

          <aside
            role="dialog"
            aria-modal="true"
            className="absolute left-0 top-0 h-full w-[82%] max-w-[360px] shadow-2xl"
            style={{ backgroundColor: colors.menu.drawerBg }}
          >
            <div className="relative px-8 pt-10">
              <div
                style={{
                  letterSpacing: "0.4em",
                  fontWeight: 300,
                  fontSize: 26,
                  color: colors.menu.logoText,
                }}
              >
                {logoText}
              </div>

              <button
                type="button"
                aria-label="Cerrar menú"
                onClick={() => setOpen(false)}
                className="absolute right-5 top-8 inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 cursor-pointer"
                style={{ color: colors.menu.closeIcon }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = colors.menu.closeHoverBg;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                <X />
              </button>
            </div>

            <nav className="mt-10 px-8">
              <ul className="space-y-6">
                {items.map((item) => {
                  const active = pathname === item.href;

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-4 rounded-lg px-4 py-3 transition-colors duration-200"
                        style={{
                          backgroundColor: active ? colors.menu.activeItemBg : "transparent",
                          color: active ? colors.menu.activeItemText : colors.menu.itemText,
                        }}
                        onMouseEnter={(e) => {
                          if (!active) {
                            e.currentTarget.style.backgroundColor = colors.menu.hoverItemBg;
                            e.currentTarget.style.color = colors.menu.hoverItemText;
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!active) {
                            e.currentTarget.style.backgroundColor = "transparent";
                            e.currentTarget.style.color = colors.menu.itemText;
                          }
                        }}
                      >
                        <span
                          style={{
                            color: active ? colors.menu.activeItemIcon : colors.menu.itemIcon,
                          }}
                          onMouseEnter={(e) => {
                            if (!active) {
                              e.currentTarget.style.color = colors.menu.hoverItemIcon;
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!active) {
                              e.currentTarget.style.color = colors.menu.itemIcon;
                            }
                          }}
                        >
                          {item.icon}
                        </span>

                        <span className="text-[18px] font-medium">
                          {item.label}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>
        </div>
      ) : null}
    </>
  );
}