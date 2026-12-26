"use client";

import type { ReactNode } from "react";

type Common = { id: string; label: string; value: string; onChange: (value: string) => void; error?: string; hint?: string; required?: boolean };

function Wrap({ id, label, error, hint, required, children }: Omit<Common, "value" | "onChange"> & { children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm">
        {label}
        {required && <span className="text-bark"> (لازم)</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-sm text-cocoa">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-alert">{error}</p>}
    </div>
  );
}

const describe = ({ id, error, hint }: Pick<Common, "id" | "error" | "hint">) => ({
  "aria-invalid": Boolean(error),
  "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
});

type TextProps = Common & { type?: "text" | "tel" | "date" | "password" | "url"; inputMode?: "numeric"; dir?: "ltr"; autoComplete?: string; maxLength?: number };

export function TextField({ type = "text", inputMode, dir, autoComplete, maxLength = 120, onChange, value, ...rest }: TextProps) {
  return (
    <Wrap {...rest}>
      <input
        id={rest.id}
        type={type}
        inputMode={inputMode}
        dir={dir}
        value={value}
        maxLength={type === "date" ? undefined : maxLength}
        required={rest.required}
        autoComplete={autoComplete ?? "off"}
        className="field"
        onChange={(event) => onChange(event.target.value)}
        {...describe(rest)}
      />
    </Wrap>
  );
}

export function TextArea({ onChange, value, maxLength = 1000, rows = 5, ...rest }: Common & { maxLength?: number; rows?: number }) {
  return (
    <Wrap {...rest}>
      <textarea id={rest.id} rows={rows} value={value} maxLength={maxLength} required={rest.required} className="field" onChange={(event) => onChange(event.target.value)} {...describe(rest)} />
    </Wrap>
  );
}

export function SelectField({ onChange, value, options, placeholder, ...rest }: Common & { options: string[]; placeholder: string }) {
  return (
    <Wrap {...rest}>
      <select id={rest.id} value={value} required={rest.required} className="field" onChange={(event) => onChange(event.target.value)} {...describe(rest)}>
        <option value="">{placeholder}</option>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </Wrap>
  );
}
