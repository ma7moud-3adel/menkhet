"use client";

import { createContext, useContext } from "react";
import type { NewFiles } from "@/lib/admin/content";
import type { Content } from "@/lib/types";

export type Store = {
  /** What is on the site now. */
  base: Content;
  /** What the site will be after publishing. */
  content: Content;
  /** Changes a copy of the content. The change is kept on this device at once. */
  edit: (change: (content: Content) => void) => void;
  addFiles: (files: NewFiles) => Promise<void>;
  /** Photos still being made smaller. Publishing waits for them. */
  trackUpload: (change: 1 | -1) => void;
  /** Local address of a photo that is not on the site yet. */
  localUrl: (path: string) => string | undefined;
};

export const StoreContext = createContext<Store | null>(null);

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore needs a StoreContext");
  return store;
}
