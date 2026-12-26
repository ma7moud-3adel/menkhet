"use client";

import { useId, useState, type DragEvent, type ReactNode } from "react";
import { REPO } from "@/lib/admin/github";
import { isSame } from "@/lib/admin/content";
import { PHOTO_TYPES } from "@/lib/admin/photos";
import { photoPath, photoSize } from "@/lib/images";
import { asset } from "@/lib/urls";
import { ArrowIcon, CameraIcon, CheckIcon, PlusIcon, TrashIcon } from "../icons";
import { useStore } from "./store";

const square = "grid size-11 shrink-0 place-items-center rounded-xl text-bark transition-colors hover:bg-flax disabled:opacity-30 disabled:hover:bg-transparent";
export const card = "rounded-[20px] border border-flax bg-paper p-4 shadow-[0_10px_28px_-22px_rgb(125_86_56/0.55)] sm:p-6";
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

const STATES = {
  live: { text: "منشور", look: "bg-leaf/10 text-leaf" },
  draft: { text: "مسودة", look: "bg-honey-light/35 text-[#6b4708]" },
  hidden: { text: "مخفي", look: "bg-flax text-cocoa" },
};
/** Where an item stands: hidden from visitors, changed but not published, or on the site as shown. */
export function Status({ item, published, isHidden = false }: { item: unknown; published: unknown; isHidden?: boolean }) {
  const isDraft = !published || !isSame(item, published);
  const states: (keyof typeof STATES)[] = [...(isHidden ? ["hidden" as const] : []), ...(isDraft ? ["draft" as const] : [])];
  if (states.length === 0) states.push("live");
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {states.map((state) => (
        <span key={state} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.8rem] font-semibold ${STATES[state].look}`}>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />{STATES[state].text}
        </span>
      ))}
    </span>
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

const inUnits = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} كيلو` : `${(bytes / 1e6).toFixed(1)} ميجا`);
/** How heavy the largest version of a new photo is, the one a visitor may download. */
export const heaviest = (files: Record<string, Blob>) => Math.max(...Object.values(files).map((blob) => blob.size));

type PhotoInputProps = {
  label: string;
  multiple?: boolean;
  /** A plain link in place of the drop area. */
  quiet?: boolean;
  /** Stores the photo and tells how many bytes are left of it. */
  onPhoto: (file: File) => Promise<number>;
};
/** Picks photos and hands them over one by one, so a phone never holds many large photos in memory. */
export function PhotoInput({ label, multiple, quiet, onPhoto }: PhotoInputProps) {
  const id = useId();
  const [now, setNow] = useState<{ url: string; name: string; index: number; count: number } | null>(null);
  const [saved, setSaved] = useState<{ count: number; before: number; after: number } | null>(null);
  const [refused, setRefused] = useState<string[]>([]);
  const [isOver, setIsOver] = useState(false);
  const { trackUpload } = useStore();

  async function take(files: File[]) {
    if (files.length === 0) return;
    setRefused([]);
    setSaved(null);
    trackUpload(1);
    const total = { count: 0, before: 0, after: 0 };
    for (const [i, file] of files.entries()) {
      const url = URL.createObjectURL(file);
      setNow({ url, name: file.name, index: i + 1, count: files.length });
      try {
        total.after += await onPhoto(file);
        total.before += file.size;
        total.count++;
      } catch {
        setRefused((names) => [...names, file.name]);
      }
      URL.revokeObjectURL(url);
    }
    setNow(null);
    if (total.count > 0) setSaved(total);
    trackUpload(-1);
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setIsOver(false);
    const files = [...event.dataTransfer.files];
    if (!now) void take(multiple ? files : files.slice(0, 1));
  }

  const focus = "cursor-pointer peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-bark";
  return (
    <div className="space-y-2">
      <input
        id={id}
        type="file"
        accept={PHOTO_TYPES}
        multiple={multiple}
        disabled={now !== null}
        className="peer sr-only"
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = "";
          void take(files);
        }}
      />
      {quiet ? (
        <label htmlFor={id} className={`link inline-flex min-h-11 items-center ${focus}`}>{label}</label>
      ) : (
        <label
          htmlFor={id}
          onDragOver={(event) => { event.preventDefault(); setIsOver(true); }}
          onDragLeave={() => setIsOver(false)}
          onDrop={drop}
          className={`flex min-h-24 items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-5 py-4 font-semibold text-bark transition-colors hover:border-honey hover:bg-honey-light/15 ${isOver ? "border-honey bg-honey-light/25" : "border-caramel/45 bg-canvas"} ${focus}`}
        >
          <CameraIcon className="size-7 shrink-0 text-caramel" />{label}
        </label>
      )}
      {now && (
        <div className="flex items-center gap-3 rounded-2xl bg-linen p-3">
          <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-flax">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={now.url} alt="" className="size-full object-cover opacity-60" />
            <span aria-hidden="true" className="spinner absolute inset-0 m-auto size-7 text-espresso" />
          </span>
          <p role="status" className="min-w-0 text-sm">بنصغّر الصورة {now.count > 1 && `${now.index} من ${now.count}`}<bdi className="block truncate text-cocoa">{now.name}</bdi></p>
        </div>
      )}
      {saved && (
        <p role="status" className="flex items-center gap-2 text-sm text-leaf">
          <CheckIcon className="size-5 shrink-0" />
          {saved.after < saved.before ? `الصور جاهزة. كانت ${inUnits(saved.before)} وبقت ${inUnits(saved.after)}.` : "الصور جاهزة."}
        </p>
      )}
      {refused.length > 0 && <Alert>مقدرناش نفتح {refused.join("، ")}. جرّب صورة JPG أو PNG.</Alert>}
    </div>
  );
}
