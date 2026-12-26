"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { changedParts, keepPending, mergeDraft, takePublished, withoutPending, type NewFiles } from "@/lib/admin/content";
import { clearDraft, loadDraft, saveDraft, savePhotos } from "@/lib/admin/draft";
import { GitHubError, checkCanWrite, loadPublished } from "@/lib/admin/github";
import { messageFor } from "@/lib/admin/messages";
import type { Problem, Section } from "@/lib/admin/validate";
import type { Content } from "@/lib/types";
import { GridIcon, HoopIcon, IdeaIcon, MessageIcon, SettingsIcon, TourIcon } from "../icons";
import { Wordmark } from "../wordmark";
import { Categories } from "./categories";
import { Ideas } from "./ideas";
import { Login } from "./login";
import { Products } from "./products";
import { PublishBar } from "./publish-bar";
import { Reviews } from "./reviews";
import { Settings } from "./settings";
import { StoreContext, type Store } from "./store";
import { TOUR, Tour } from "./tour";

const TOKEN_KEY = "menkhet-admin-token";
/** The next step of the tour, or "done". Nothing yet means a first visit. */
const TOUR_KEY = "menkhet-admin-tour";
const SECTIONS: { id: Section; name: string; Icon: typeof HoopIcon }[] = [
  { id: "products", name: "المنتجات", Icon: HoopIcon },
  { id: "categories", name: "الأقسام", Icon: GridIcon },
  { id: "reviews", name: "رسائل العملاء", Icon: MessageIcon },
  { id: "ideas", name: "تقدر تطلب إيه", Icon: IdeaIcon },
  { id: "settings", name: "إعدادات الموقع", Icon: SettingsIcon },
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
  /** True while a saved token opens the dashboard, so the login form does not flash by. */
  const [opening, setOpening] = useState(true);
  const [tour, setTour] = useState<number | null>(null);

  const show = useCallback((next: Section, item: number | null = null) => {
    setSection(next);
    setOpened(item);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const goTour = useCallback((step: number) => {
    localStorage.setItem(TOUR_KEY, String(step));
    const { section: next, opensFirst } = TOUR[step]!;
    if (next) show(next, opensFirst ? 0 : null);
    setTour(step);
  }, [show]);
  const endTour = () => {
    localStorage.setItem(TOUR_KEY, "done");
    setTour(null);
  };

  const logout = useCallback((reason = "") => {
    localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setWork(null);
    setOpened(null);
    setError(reason);
    setOpening(false);
    setTour(null);
  }, []);

  const enter = useCallback(async (candidate: string, isNew: boolean) => {
    setBusy(true);
    setOpening(!isNew);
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
      const next = localStorage.getItem(TOUR_KEY);
      if (next !== "done") goTour(TOUR[Number(next)] ? Number(next) : 0);
    } catch (problem) {
      if (problem instanceof GitHubError && (problem.problem === "token" || problem.problem === "access")) localStorage.removeItem(TOKEN_KEY);
      setError(messageFor(problem));
    } finally {
      setBusy(false);
      setOpening(false);
    }
  }, [goTour]);

  useEffect(() => {
    // Storage is only readable in the browser, after the static page has loaded.
    const saved = localStorage.getItem(TOKEN_KEY);
    void Promise.resolve().then(() => {
      if (saved) return enter(saved, false);
      setBusy(false);
      setOpening(false);
      if (localStorage.getItem(TOUR_KEY) === null) setTour(0);
    });
  }, [enter]);

  // On a phone the tabs scroll sideways, so the open one is brought into sight.
  useEffect(() => {
    document.querySelector("[data-tour-nav] [aria-pressed=true]")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" });
  }, [section]);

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

  if (opening && !work) {
    return (
      <main className="sunlit grid min-h-dvh place-content-center justify-items-center gap-5">
        <Wordmark className="text-2xl text-bark" />
        <span aria-hidden="true" className="spinner size-10 text-bark" />
        <p role="status">بنفتح اللوحة…</p>
      </main>
    );
  }

  if (!work || !store) {
    // A lost connection is no reason to paste the token again.
    const saved = error && !busy ? localStorage.getItem(TOKEN_KEY) : null;
    // The rest of the tour needs the dashboard itself, so it goes on after login.
    const leaveKeyStep = () => {
      localStorage.setItem(TOUR_KEY, "1");
      setTour(null);
      // The field is out of reach until the tour has closed.
      requestAnimationFrame(() => document.getElementById("token")?.focus());
    };
    return (
      <>
        <Login error={error} busy={busy} onLogin={(candidate) => void enter(candidate, true)} onRetry={saved ? () => void enter(saved, false) : undefined} onTour={() => setTour(0)} />
        {tour !== null && <Tour step={0} isLogin onStep={leaveKeyStep} onEnd={endTour} />}
      </>
    );
  }

  /** Starts again from published content. Messages still waiting for the customer's yes stay. */
  const restart = (published: Content) => {
    void clearDraft().catch(() => undefined);
    setWork({ ...fresh(published), content: keepPending(published, work.content) });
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
      <div className="min-h-dvh bg-canvas">
        <header className="sunlit">
          <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3">
            <p className="flex items-center gap-3"><Wordmark className="text-xl text-bark" /><span className="hidden text-sm text-cocoa sm:inline">لوحة التحكم</span></p>
            <div data-tour="account" className="flex items-center gap-x-5">
              <button type="button" className="link inline-flex min-h-11 items-center gap-1.5 text-sm" disabled={isSending} onClick={() => goTour(0)}><TourIcon className="size-5" />جولة تعريفية</button>
              <button type="button" className="link min-h-11 text-sm" onClick={() => logout()}>تسجيل الخروج<span className="sr-only sm:not-sr-only"> ومسح التوكن</span></button>
            </div>
          </div>
          <div className="stitch-x" aria-hidden="true" />
        </header>
        <nav aria-label="أقسام اللوحة" data-tour-nav className="sticky top-0 z-20 border-b border-flax bg-paper/95">
          <div className="shell scroll-x flex gap-2 py-2.5">
            {SECTIONS.map(({ id, name, Icon }) => (
              <button key={id} type="button" className="chip gap-2" aria-pressed={id === section} onClick={() => show(id)}><Icon className="size-5" />{name}</button>
            ))}
          </div>
        </nav>
        <main className="shell max-w-4xl pt-8 pb-64" inert={isSending}>
          {opened === null && <h1 className="mb-3 text-5xl">{SECTIONS.find((s) => s.id === section)?.name}</h1>}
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
        {tour !== null && <Tour step={tour} isLogin={false} onStep={goTour} onEnd={endTour} />}
      </div>
    </StoreContext>
  );
}
