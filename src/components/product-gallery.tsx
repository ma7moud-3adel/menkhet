"use client";

import { useRef, useState } from "react";
import type { ProductImage } from "@/lib/types";
import { closeOnBackdrop } from "./dialogs";
import { CloseIcon } from "./icons";
import { Photo } from "./photo";
import { Lens } from "./ui/lens";

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [index, setIndex] = useState(0);
  const lightbox = useRef<HTMLDialogElement>(null);
  const slides = useRef<HTMLUListElement>(null);
  const current = images[index] ?? images[0];
  if (!current) return null;

  function openLightbox() {
    lightbox.current?.showModal();
    slides.current?.children[index]?.scrollIntoView({ behavior: "instant", inline: "center", block: "nearest" });
  }

  return (
    <div>
      <button type="button" className="block w-full" onClick={openLightbox} aria-label={`كبّر صورة ${name}`}>
        <span className="sewn block">
          <Lens>
            <Photo key={current.id} id={current.id} alt={current.alt} eager sizes="(min-width: 64rem) 36rem, 95vw" className="h-auto max-h-[85dvh] w-full object-contain" />
          </Lens>
        </span>
      </button>
      {images.length > 1 && (
        <ul className="mt-3 flex gap-3">
          {images.map((image, i) => (
            <li key={image.id}>
              <button type="button" onClick={() => setIndex(i)} aria-pressed={i === index} aria-label={`صورة ${i + 1} من ${images.length}`} className="block w-20 overflow-hidden rounded border-2 border-dashed border-transparent p-0.5 aria-pressed:border-caramel">
                <Photo id={image.id} alt="" sizes="80px" className="aspect-3/4 w-full rounded-sm object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog ref={lightbox} {...closeOnBackdrop} aria-label={`صور ${name}`} className="m-0 h-dvh max-h-none w-screen max-w-none bg-paper">
        <button type="button" onClick={() => lightbox.current?.close()} aria-label="اقفل الصورة" className="fixed end-4 top-4 z-10 grid size-12 place-items-center rounded-md bg-linen text-bark">
          <CloseIcon />
        </button>
        <ul ref={slides} className="scroll-x flex h-full snap-x snap-mandatory">
          {images.map((image) => (
            <li key={image.id} className="grid h-full w-screen shrink-0 snap-center place-items-center overflow-auto">
              <Photo id={image.id} alt={image.alt} sizes="100vw" className="max-h-dvh w-auto max-w-full object-contain" />
            </li>
          ))}
        </ul>
      </dialog>
    </div>
  );
}
