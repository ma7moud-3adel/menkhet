"use client";

import { useId, useState, type ReactNode } from "react";
import { REPO } from "@/lib/admin/github";
import { PHOTO_TYPES } from "@/lib/admin/photos";
import { photoPath, photoSize } from "@/lib/images";
import { asset } from "@/lib/urls";
import { ArrowIcon, PlusIcon, TrashIcon } from "../icons";
import { useStore } from "./store";

const square = "grid size-11 shrink-0 place-items-center rounded-xl text-bark hover:bg-flax disabled:opacity-30 disabled:hover:bg-transparent";
export const card = "rounded-2xl border border-flax bg-paper p-4 sm:p-5";
export const nameOr = (name: string) => name.trim() || "من غير اسم";

export function Alert({ children }: { children: ReactNode }) {
  return <div role="alert" className="rounded-xl border border-alert/40 bg-alert/5 px-4 py-3 text-alert">{children}</div>;
}

export function AddButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <button type="button" className="btn btn-honey" onClick={onClick}><PlusIcon />{children}</button>;
}

export function Switch({ label, hideLabel, checked, onChange }: { label: string; hideLabel?: boolean; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={hideLabel ? label : undefined} onClick={() => onChange(!checked)} className="inline-flex min-h-11 items-center gap-3">
      <span aria-hidden="true" className={`flex h-7 w-12 shrink-0 rounded-full p-1 transition-colors ${checked ? "bg-bark" : "bg-[#a08a76]"}`}>
        <span className={`size-5 rounded-full bg-paper transition-transform ${checked ? "-translate-x-5" : ""}`} />
      </span>
      {!hideLabel && label}
    </button>
  );
}

/** Moves one item of a list one place up or down. */
export function moveItem<T>(list: T[], index: number, by: 1 | -1) {
  const [item] = list.splice(index, 1);
  if (item !== undefined) list.splice(index + by, 0, item);
}

export function MoveButtons({ name, index, count, onMove }: { name: string; index: number; count: number; onMove: (by: 1 | -1) => void }) {
  return (
    <span className="flex">
      <button type="button" className={square} disabled={index === 0} onClick={() => onMove(-1)} aria-label={`طلّع ${name}`}><ArrowIcon className="rotate-90" /></button>
      <button type="button" className={square} disabled={index === count - 1} onClick={() => onMove(1)} aria-label={`نزّل ${name}`}><ArrowIcon className="-rotate-90" /></button>
    </span>
  );
}

export function DeleteButton({ name, onDelete }: { name: string; onDelete: () => void }) {
  return (
    <button type="button" className={`${square} hover:text-alert`} aria-label={`امسح ${name}`} onClick={() => window.confirm(`تمسح ${name}؟`) && onDelete()}>
      <TrashIcon />
    </button>
  );
}

type ChoiceProps = { label: string; value: string; options: { value: string; label: string }[]; hint?: string; onChange: (value: string) => void };
export function Choice({ label, value, options, hint, onChange }: ChoiceProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm">{label}</label>
      <select id={id} value={value} className="field" aria-describedby={hint && `${id}-hint`} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-cocoa">{hint}</p>}
    </div>
  );
}

/** A picture of the site: from this device if it is new, else from the site, else from the repository. */
export function Thumb({ path, className = "" }: { path: string | undefined; className?: string }) {
  const { localUrl } = useStore();
  const [missing, setMissing] = useState("");
  if (!path) return <span className={`grid place-items-center bg-flax p-1 text-center text-xs text-cocoa ${className}`}>من غير صورة</span>;
  const published = missing === path ? `https://raw.githubusercontent.com/${REPO}/main/public${path}` : asset(path);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={localUrl(path) ?? published} alt="" loading="lazy" className={`bg-flax object-cover ${className}`} onError={() => setMissing(path)} />
  );
}

/** The smallest file of a product photo. */
export function useSmallPhoto() {
  const { content } = useStore();
  return (id: string | undefined) => {
    const width = id && (content.sizes[id] ?? photoSize(id))?.widths[0];
    return id && width ? photoPath(id, width) : undefined;
  };
}

type PhotoInputProps = { label: string; multiple?: boolean; quiet?: boolean; onPhoto: (file: File) => Promise<void> };
/** Picks photos and hands them over one by one, so a phone never holds many large photos in memory. */
export function PhotoInput({ label, multiple, quiet, onPhoto }: PhotoInputProps) {
  const id = useId();
  const [waiting, setWaiting] = useState(0);
  const [refused, setRefused] = useState<string[]>([]);
  const { trackUpload } = useStore();

  async function take(files: File[]) {
    setRefused([]);
    setWaiting(files.length);
    trackUpload(1);
    for (const file of files) {
      try {
        await onPhoto(file);
      } catch {
        setRefused((names) => [...names, file.name]);
      }
      setWaiting((count) => count - 1);
    }
    trackUpload(-1);
  }

  return (
    <div className="space-y-2">
      <input
        id={id}
        type="file"
        accept={PHOTO_TYPES}
        multiple={multiple}
        disabled={waiting > 0}
        className="peer sr-only"
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = "";
          void take(files);
        }}
      />
      <label htmlFor={id} className={`${quiet ? "link inline-flex min-h-11 items-center" : "btn btn-paper"} cursor-pointer peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-bark`}>
        {label}
      </label>
      <p role="status" className="text-sm text-cocoa empty:hidden">{waiting > 0 && `بنصغّر الصور، فاضل ${waiting}…`}</p>
      {refused.length > 0 && <Alert>مقدرناش نفتح {refused.join("، ")}. جرّب صورة JPG أو PNG.</Alert>}
    </div>
  );
}
