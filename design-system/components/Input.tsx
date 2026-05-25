"use client";

import React from "react";

type SharedProps = {
  as?: "input" | "textarea";
  fullWidth?: boolean;

  /** Para marcar error (borde rojo) */
  error?: boolean;

  /** Texto debajo cuando hay error */
  errorText?: string;

  /** Texto debajo cuando NO hay error (opcional) */
  helperText?: string;
};

type InputProps =
  | (SharedProps & React.InputHTMLAttributes<HTMLInputElement> & { as?: "input" })
  | (SharedProps & React.TextareaHTMLAttributes<HTMLTextAreaElement> & { as: "textarea" });

const Input = React.forwardRef<HTMLInputElement | HTMLTextAreaElement, InputProps>(
  (
    {
      as = "input",
      fullWidth = true,
      className = "",
      style,
      error = false,
      errorText,
      helperText,
      ...props
    },
    ref
  ) => {
    const classes = `ds-input ${as === "textarea" ? "ds-input--textarea" : "ds-input--pill"} ${
      fullWidth ? "ds-input--full" : ""
    } ${error ? "ds-input--error" : ""} ${className}`;

    const supportText = error ? errorText : helperText;

    return (
      <>
        <div className="ds-input-wrap">
          {as === "textarea" ? (
            <textarea
              ref={ref as React.ForwardedRef<HTMLTextAreaElement>}
              className={classes}
              style={style}
              aria-invalid={error || undefined}
              {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
            />
          ) : (
            <input
              ref={ref as React.ForwardedRef<HTMLInputElement>}
              className={classes}
              style={style}
              aria-invalid={error || undefined}
              {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
            />
          )}

          {supportText ? (
            <p className={`ds-support ${error ? "ds-support--error" : ""}`}>{supportText}</p>
          ) : null}
        </div>

        <style jsx>{`
          .ds-input-wrap {
            width: 100%;
          }

          .ds-input {
            background: #f4f4f5;
            width: auto;
            box-sizing: border-box;
            color: #111;
            font-size: 16px;
            padding: 10px 14px;
            outline: none;
            border: 1px solid #e4e4e7;
            transition: box-shadow 0.15s ease, border-color 0.15s ease;
          }

          .ds-input--full {
            width: 100%;
          }

          .ds-input--pill {
            /* Changed from pill to rounded square */
            border-radius: 8px;
            height: auto;
            min-height: 42px;
          }

          .ds-input--textarea {
            border-radius: 8px;
            min-height: 120px;
            resize: vertical;
          }

          .ds-input::placeholder {
            color: #a1a1aa;
          }

          .ds-input:focus {
            border-color: #1a73e8;
            box-shadow: 0 0 0 2px rgba(26, 115, 232, 0.1);
          }

          .ds-input--error {
            border-color: #e53935;
          }

          .ds-input--error:focus {
            box-shadow: 0 0 0 4px rgba(229, 57, 53, 0.18);
          }

          .ds-input:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          .ds-support {
            margin: 10px 0 0;
            font-size: 14px;
            line-height: 1.2;
            color: #666;
            font-weight: 600;
          }

          .ds-support--error {
            color: #e53935;
          }
        `}</style>
      </>
    );
  }
);

Input.displayName = "Input";
export default Input;