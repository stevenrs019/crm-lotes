"use client";

import React from "react";

type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement> & {
  /** Si querés mostrar algo tipo "(opcional)" al final */
  hint?: string;
};

export default function Label({ children, hint, className = "", ...props }: LabelProps) {
  return (
    <>
      <label className={`ds-label ${className}`} {...props}>
        {children}
        {hint ? <span className="ds-label__hint"> {hint}</span> : null}
      </label>

      <style jsx>{`
        .ds-label {
          display: block;
          font-weight: 800;
          color: #111;
          line-height: 1.2;
          margin-bottom: 4px;
          font-size: clamp(16px, 2.2vw, 18px);
        }

        .ds-label__hint {
          font-weight: 800;
        }
      `}</style>
    </>
  );
}