import type { ReactNode } from "react";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      {hint ? <span className="mt-0.5 block text-sm text-muted">{hint}</span> : null}
      <span className="mt-1.5 block">{children}</span>
    </label>
  );
}

export const inputClass =
  "w-full rounded-md border border-line bg-card px-3 py-2 text-ink outline-none focus:border-moss";

export const buttonClass =
  "inline-flex items-center justify-center rounded-md bg-moss px-4 py-2 text-sm font-medium text-white hover:opacity-90";

export const quietButtonClass =
  "inline-flex items-center justify-center rounded-md border border-line bg-card px-4 py-2 text-sm font-medium text-ink hover:border-moss";
