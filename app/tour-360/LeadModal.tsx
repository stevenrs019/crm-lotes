"use client";

import Button from "@/design-system/components/Button";
import Title from "../../design-system/components/Title";
import Subtitle from "../../design-system/components/Subtitle";
import Label from "@/design-system/components/Label";
import Input from "@/design-system/components/Input";
import PhoneInput, { getCountryCallingCode } from "react-phone-number-input";
import React, { useEffect, useState } from "react";

type LeadModalProps = {
  open: boolean;
  onClose: () => void;
  loteId: number;
  numeroLote: string;
  bloque: string;
  proyecto: string;
};

const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

const CustomCountrySelect = ({ value, onChange, labels, options, iconComponent: Icon }: any) => {
  return (
    <div className="ds-country-select-wrap" style={{ position: "relative", display: "flex", alignItems: "center", height: "100%", minWidth: "80px", cursor: "pointer" }}>
      <div className="ds-country-select-trigger" style={{ display: "flex", alignItems: "center", gap: 6, pointerEvents: "none", width: "100%" }}>
         {value && Icon ? <Icon country={value} label={labels ? labels[value] : value} /> : null}
         {value ? <span style={{ fontSize: "15px", fontWeight: 500 }}>+{getCountryCallingCode(value)}</span> : null}
         <svg viewBox="0 0 24 24" width={14} height={14} stroke="currentColor" fill="none" strokeWidth="2" style={{ marginLeft: "auto", opacity: 0.5 }}><path d="M6 9l6 6 6-6"/></svg>
      </div>
      <select 
        value={value} 
        onChange={e => onChange(e.target.value)} 
        style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", opacity: 0, cursor: "pointer" }}
      >
         {options.map((o: any) => (
             <option key={o.value || "ZZ"} value={o.value}>
               {o.label} {o.value ? `+${getCountryCallingCode(o.value)}` : ""}
             </option>
         ))}
      </select>
    </div>
  );
};

export default function LeadModal({ open, onClose, loteId, numeroLote, bloque, proyecto }: LeadModalProps) {
  const [name, setName] = useState("");
  const [touchedName, setTouchedName] = useState(false);

  const [email, setEmail] = useState("");
  const [touchedEmail, setTouchedEmail] = useState(false);

  const [phone, setPhone] = useState("");
  const [touchedPhone, setTouchedPhone] = useState(false);

  const [message, setMessage] = useState("");

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const nameInvalid = name.trim() === "";
  const emailInvalid = email.trim() === "" || !isValidEmail(email);
  const phoneInvalid = !phone || phone.trim() === "";

  const hasNameError = touchedName && nameInvalid;
  const hasEmailError = touchedEmail && emailInvalid;
  const hasPhoneError = touchedPhone && phoneInvalid;

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(0,0,0,0.65)",
        width: "100dvw",
        height: "100dvh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: 14,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: "min(560px, 100%)",
          maxHeight: "calc(100dvh - 28px)",
          background: "white",
          color: "#111827",
          borderRadius: 18,
          overflow: "hidden",
          boxShadow: "0 24px 80px rgba(0,0,0,0.55)",
          display: "flex",
          flexDirection: "column",
          padding: "20px",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header fijo */}
        <div
          style={{
            padding: "14px 14px 10px",
            borderBottom: "1px solid #e5e7eb",
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            alignItems: "flex-start",
            flexShrink: 0,
          }}
        >
          <div>
            <Title as="h3">Hablar con un Asesor</Title>
            <Subtitle size="md">
              Dejanos tus datos y un asesor te contactará. ({proyecto} • Bloque {bloque} • Lote {numeroLote})
            </Subtitle>
          </div>

          <button
            onClick={onClose}
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              fontSize: 20,
              padding: 6,
              lineHeight: 1,
            }}
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: 14, overflow: "auto" }}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();

              setTouchedName(true);
              setTouchedEmail(true);
              setTouchedPhone(true);

              if (nameInvalid || emailInvalid || phoneInvalid) return;

              setStatus("loading");
              try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL;
                const res = await fetch(`${apiUrl}/api/public/solicitudes`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    nombreCompleto: name.trim(),
                    correo: email.trim(),
                    telefono: phone.trim(),
                    mensajeAdicional: message.trim() || undefined,
                    loteId,
                    numeroLote,
                    bloque,
                    proyecto,
                  }),
                });
                if (!res.ok) throw new Error("Error al enviar");
                setStatus("success");
              } catch {
                setStatus("error");
              }
            }}
            style={{ display: "grid", gap: 14 }}
          >
            {/* Nombre */}
            <div style={{ display: "grid", gap: 6 }}>
              <Label htmlFor="fullName">Nombre completo:</Label>
              <Input
                id="fullName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => setTouchedName(true)}
                placeholder="Escribí tu nombre completo"
                required
                error={hasNameError}
                errorText="Este campo es obligatorio."
              />
            </div>

            {/* Correo */}
            <div style={{ display: "grid", gap: 6 }}>
              <Label htmlFor="email">Correo electrónico:</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouchedEmail(true)}
                placeholder="tu@correo.com"
                required
                error={hasEmailError}
                errorText={email.trim() === "" ? "Este campo es obligatorio." : "Ingresá un correo válido."}
              />
            </div>

            {/* Teléfono */}
            <div style={{ display: "grid", gap: 6 }}>
              <Label htmlFor="phone">Número de teléfono:</Label>
               <div style={{ width: "100%" }}>
                <PhoneInput
                  international={false}
                  defaultCountry="CR"
                  countrySelectComponent={CustomCountrySelect}
                  value={phone}
                  onChange={(val) => {
                    setPhone(val || "");
                    setTouchedPhone(true);
                  }}
                  onBlur={() => setTouchedPhone(true)}
                  className={`ds-phone-input ${hasPhoneError ? "error" : ""}`}
                />
                {hasPhoneError && (
                  <p
                    className="ds-support ds-support--error"
                    style={{ margin: "10px 0 0", fontSize: 14, fontWeight: 600, color: "#e53935", lineHeight: 1.2 }}
                  >
                    Este campo es obligatorio completarlo correctamente.
                  </p>
                )}
              </div>
            </div>

            {/* Mensaje */}
            <div style={{ display: "grid", gap: 6 }}>
              <Label htmlFor="message">Mensaje adicional: (opcional)</Label>
              <Input
                as="textarea"
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="¿En qué podemos ayudarte?"
                rows={5}
              />
            </div>

            {status === "success" ? (
              <div style={{ textAlign: "center", padding: "16px 0", color: "#16a34a", fontWeight: 600 }}>
                ✅ ¡Solicitud enviada! Un asesor se pondrá en contacto contigo pronto.
              </div>
            ) : (
              <>
                {status === "error" && (
                  <p style={{ color: "#dc2626", fontSize: 14, textAlign: "center" }}>
                    Ocurrió un error al enviar. Por favor intentá de nuevo.
                  </p>
                )}
                <Button full disabled={status === "loading"}>
                  {status === "loading" ? "Enviando..." : "Enviar Solicitud"}
                </Button>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}