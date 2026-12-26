"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { changedParts, keepPending, mergeDraft, takePublished, withoutPending, type NewFiles } from "@/lib/admin/content";
import { clearDraft, loadDraft, saveDraft, savePhotos } from "@/lib/admin/draft";
import { GitHubError, checkCanWrite, loadPublished } from "@/lib/admin/github";
import { messageFor } from "@/lib/admin/messages";
import type { Problem, Section } from "@/lib/admin/validate";
import type { Content } from "@/lib/types";
import { Wordmark } from "../wordmark";
import { Categories } from "./categories";
import { Ideas } from "./ideas";
import { Login } from "./login";
import { Products } from "./products";
import { PublishBar } from "./publish-bar";
import { Reviews } from "./reviews";
import { Settings } from "./settings";
import { StoreContext, type Store } from "./store";

const TOKEN_KEY = "menkhet-admin-token";
const SECTIONS: { id: Section; name: string }[] = [
  { id: "products", name: "المنتجات" },
  { id: "categories", name: "الأقسام" },
  { id: "reviews", name: "رسائل العملاء" },
  { id: "ideas", name: "تقدر تطلب إيه" },
  { id: "settings", name: "إعدادات الموقع" },
];

/** `base` is where the draft began, `published` what the site held when we last looked. They differ only after a clash. */
type Work = { base: Content; published: Content; content: Content; files: NewFiles };
const fresh = (published: Content): Work => ({ base: published, published, content: published, files: {} });
const NOT_KEPT = "المتصفح مش قادر يحفظ المسودة. انشر قبل ما تقفل الصفحة.";
const toUrls = (files: NewFiles) => Object.fromEntries(Object.entries(files).map(([path, blob]) => [path, URL.createObjectURL(blob)]));

export function AdminApp() {
  const [token, setToken] = useState("");
  const [work, setWork] = useState<Work | null>(null);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [section, setSection] = useState<Section>("products");
  const [opened, setOpened] = useState<number | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [uploads, setUploads] = useState(0);

  const logout = useCallback((reason = "") => {
    localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setWork(null);
    setOpened(null);
    setError(reason);
  }, []);

  const enter = useCallback(async (candidate: string, isNew: boolean) => {
    setBusy(true);
    setError("");
    try {
      if (isNew) await checkCanWrite(candidate);
      const published = await loadPublished(candidate);
      const draft = await loadDraft().catch(() => null);
      localStorage.setItem(TOKEN_KEY, candidate);
      setToken(candidate);
      if (draft) {
        const { content, clashes } = mergeDraft(draft.base, withoutPending(draft.content), published);
        // A clashing part keeps its old starting point, so publishing notices the clash and asks.
        const base = { ...published, ...Object.fromEntries(clashes.map((part) => [part, draft.base[part]])) };
        setUrls(toUrls(draft.files));
        setWork({ base, published, content: keepPending(content, draft.content), files: draft.files });
      } else {
        setWork(fresh(published));
      }
    } catch (problem) {
      if (problem instanceof GitHubError && (problem.problem === "token" || problem.problem === "access")) localStorage.removeItem(TOKEN_KEY);
      setError(messageFor(problem));
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    // Storage is only readable in the browser, after the static page has loaded.
    const saved = localStorage.getItem(TOKEN_KEY);
    void Promise.resolve().then(() => (saved ? enter(saved, false) : setBusy(false)));
  }, [enter]);

  const base = work?.base;
  const content = work?.content;
  const changes = useMemo(() => (base && content ? changedParts(base, withoutPending(content)) : []), [base, content]);
  const hasDraft = useMemo(() => Boolean(base && content && changedParts(base, content).length > 0), [base, content]);

  useEffect(() => {
    if (!base || !content) return;
    void (hasDraft ? saveDraft({ base, content }) : clearDraft()).catch(() => setError(NOT_KEPT));
  }, [base, content, hasDraft]);

  const store = useMemo<Store | null>(
    () =>
      base && content
        ? {
            base,
            content,
            edit: (change) =>
              setWork((old) => {
                if (!old) return old;
                const next = structuredClone(old.content);
                change(next);
                return { ...old, content: next };
              }),
            addFiles: async (files) => {
              await savePhotos(files).catch(() => setError(NOT_KEPT));
              setUrls((old) => ({ ...old, ...toUrls(files) }));
              setWork((old) => old && { ...old, files: { ...old.files, ...files } });
            },
            trackUpload: (change) => setUploads((count) => count + change),
            localUrl: (path) => urls[path],
          }
        : null,
    [base, content, urls],
  );

  if (!work || !store) {
    // A lost connection is no reason to paste the token again.
    const saved = error && !busy ? localStorage.getItem(TOKEN_KEY) : null;
    return <Login error={error} busy={busy} onLogin={(candidate) => void enter(candidate, true)} onRetry={saved ? () => void enter(saved, false) : undefined} />;
  }

  /** Starts again from published content. Messages still waiting for the customer's yes stay. */
  const restart = (published: Content) => {
    void clearDraft().catch(() => undefined);
    setWork({ ...fresh(published), content: keepPending(published, work.content) });
  };
  const show = (next: Section, item: number | null = null) => {
    setSection(next);
    setOpened(item);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const screens: Record<Section, React.ReactNode> = {
    products: <Products opened={opened} onOpen={(item) => show("products", item)} />,
    categories: <Categories />,
    reviews: <Reviews />,
    ideas: <Ideas opened={opened} onOpen={(item) => show("ideas", item)} />,
    settings: <Settings />,
  };

  return (
    <StoreContext value={store}>
      <div className="min-h-dvh bg-linen">
        <header className="border-b border-flax bg-paper">
          <div className="shell flex flex-wrap items-center justify-between gap-x-6 py-2">
            <Wordmark className="text-lg text-bark" />
            <button type="button" className="link min-h-11 text-sm" onClick={() => logout()}>تسجيل الخروج ومسح التوكن</button>
          </div>
        </header>
        <nav aria-label="أقسام اللوحة" className="sticky top-0 z-20 border-b border-flax bg-paper">
          <div className="shell scroll-x flex gap-2 py-2.5">
            {SECTIONS.map(({ id, name }) => (
              <button key={id} type="button" className="chip" aria-pressed={id === section} onClick={() => show(id)}>{name}</button>
            ))}
          </div>
        </nav>
        <main className="shell max-w-4xl pt-6 pb-56" inert={isSending}>
          {opened === null && <h1 className="mb-4 text-4xl">{SECTIONS.find((s) => s.id === section)?.name}</h1>}
          {screens[section]}
        </main>
        <PublishBar
          token={token}
          files={work.files}
          changes={changes}
          warning={error}
          isSending={isSending}
          isUploading={uploads > 0}
          onSending={setIsSending}
          onPublished={restart}
          onDiscard={() => {
            setOpened(null);
            restart(work.published);
          }}
          onReload={async () => {
            const published = await loadPublished(token);
            setOpened(null);
            setWork(takePublished(work.base, work.content, published, work.files));
          }}
          onLogout={logout}
          onProblem={(problem: Problem) => show(problem.section, problem.item ?? null)}
        />
      </div>
    </StoreContext>
  );
}
