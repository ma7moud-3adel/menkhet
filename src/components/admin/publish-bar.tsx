"use client";

import { useEffect, useState } from "react";
import { FILES, withoutPending, type NewFiles } from "@/lib/admin/content";
import { ClashError, GitHubError, REPO, publish, readDeployment, type Deployment } from "@/lib/admin/github";
import { messageFor } from "@/lib/admin/messages";
import { findLostPhotos, findProblems, tidy, type Problem } from "@/lib/admin/validate";
import type { Content } from "@/lib/types";
import { asset } from "@/lib/urls";
import { CheckIcon } from "../icons";
import { Alert } from "./parts";
import { useStore } from "./store";

const CHECK_EVERY = 8000;
const CHECKS = 90;

type Props = {
  token: string;
  files: NewFiles;
  changes: (keyof Content)[];
  warning: string;
  isSending: boolean;
  isUploading: boolean;
  onSending: (isSending: boolean) => void;
  onPublished: (content: Content) => void;
  onDiscard: () => void;
  onReload: () => Promise<void>;
  onLogout: (reason: string) => void;
  onProblem: (problem: Problem) => void;
};

export function PublishBar({ token, files, changes, warning, isSending, isUploading, onSending, onPublished, onDiscard, onReload, onLogout, onProblem }: Props) {
  const { base, content } = useStore();
  const [problems, setProblems] = useState<Problem[]>([]);
  const [clashes, setClashes] = useState<(keyof Content)[]>([]);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState("");
  /** How much of the photos has left, from 0 to 1. */
  const [sent, setSent] = useState(0);
  const [commit, setCommit] = useState("");
  const [deployment, setDeployment] = useState<Deployment>({ state: "waiting" });

  // Follows the deployment until it ends. A failed check is skipped, the next one may work.
  useEffect(() => {
    if (!commit) return;
    let timer: ReturnType<typeof setTimeout>;
    let left = CHECKS;
    const check = async () => {
      const now = await readDeployment(token, commit).catch(() => null);
      if (left === 0) return;
      if (now) setDeployment(now);
      if (now?.state !== "done" && now?.state !== "failed" && --left > 0) timer = setTimeout(check, CHECK_EVERY);
    };
    timer = setTimeout(check, CHECK_EVERY);
    return () => {
      left = 0;
      clearTimeout(timer);
    };
  }, [commit, token]);

  function leave(problem: unknown) {
    if (problem instanceof GitHubError && problem.problem === "token") onLogout(messageFor(problem));
    else setError(messageFor(problem));
  }

  async function send(overwrite = false) {
    const ready = tidy(withoutPending(content));
    const found = [...findProblems(ready), ...findLostPhotos(base, ready, files)];
    setProblems(found);
    setClashes([]);
    setError("");
    if (found.length > 0) return;

    onSending(true);
    setProgress("بنحفظ…");
    setSent(0);
    try {
      const result = await publish({ token, base, content: ready, files, overwrite, onProgress: (done, total) => {
        setProgress(done < total ? `بنرفع الصور، ${done + 1} من ${total}` : "بنحفظ التعديلات…");
        setSent(total ? done / total : 1);
      } });
      setDeployment({ state: "waiting" });
      setCommit(result.commit);
      onPublished(result.content);
    } catch (problem) {
      if (problem instanceof ClashError) setClashes(problem.parts);
      else leave(problem);
    } finally {
      onSending(false);
    }
  }

  async function reload() {
    onSending(true);
    setProgress("بنجيب النسخة المنشورة…");
    await onReload().then(() => setClashes([]), leave);
    onSending(false);
  }

  const hasChanges = changes.length > 0;
  const isDeploying = commit && !hasChanges && !isSending && (deployment.state === "waiting" || deployment.state === "running");
  const runs = `https://github.com/${REPO}/actions`;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 max-h-[70dvh] overflow-y-auto border-t border-flax bg-paper shadow-[0_-12px_32px_-20px_rgb(125_86_56/0.5)]">
      {(isSending || isDeploying) && <div aria-hidden="true" className="h-1 bg-flax"><div className="sewing h-full transition-[width] duration-500" style={{ width: isSending ? `${15 + sent * 70}%` : "100%" }} /></div>}
      <div className="shell max-w-4xl space-y-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {problems.length > 0 && (
          <Alert>
            <p className="font-semibold">صلّح دول قبل النشر:</p>
            <ul>
              {problems.map((problem, i) => (
                <li key={i}>
                  <button type="button" className="min-h-11 text-start underline underline-offset-4" onClick={() => { setProblems([]); onProblem(problem); }}>{problem.text}</button>
                </li>
              ))}
            </ul>
          </Alert>
        )}
        {clashes.length > 0 && (
          <Alert>
            <p>{clashes.map((part) => FILES[part].label).join("، ")}: في تعديل اتنشر من جهاز تاني بعد ما بدأت. اختار تكمل بأنهي نسخة. باقي تعديلاتك زي ما هي.</p>
            <div className="mt-2 flex flex-wrap gap-3">
              <button type="button" className="btn btn-paper" onClick={() => void reload()}>هات النسخة المنشورة</button>
              <button type="button" className="btn btn-paper" onClick={() => void send(true)}>انشر نسختي فوقها</button>
            </div>
          </Alert>
        )}
        {(error || warning) && <Alert>{error || warning}</Alert>}
        {commit && !hasChanges && !isSending && (
          deployment.state === "failed" ? (
            <Alert>اتحفظ، بس النشر وقف والموقع لسه على النسخة القديمة. <a href={deployment.url ?? runs} target="_blank" rel="noopener noreferrer" className="underline">شوف السبب على GitHub</a></Alert>
          ) : (
            <p role="status" className="flex flex-wrap items-center gap-x-4">
              {deployment.state === "done" ? (
                <><CheckIcon className="text-leaf" /><span className="font-semibold">التعديلات بقت على الموقع</span> <a href={asset("/")} target="_blank" rel="noopener" className="link py-2">افتح الموقع</a></>
              ) : (
                <>
                  <span><span className="font-semibold">اتحفظ.</span> {deployment.state === "running" ? <span>الموقع بيتحدّث</span> : "الموقع هيتحدّث خلال دقيقتين تلاتة"}</span>
                  <a href={deployment.url ?? runs} target="_blank" rel="noopener noreferrer" className="link py-2">تابع النشر على GitHub</a>
                </>
              )}
            </p>
          )
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p role="status" className="min-w-0 flex-1 basis-52 text-sm text-cocoa">
            {isSending ? progress : hasChanges ? "عندك تعديلات لسه ما اتنشرتش. محفوظة على الجهاز ده." : "مفيش تعديلات جديدة."}
          </p>
          {hasChanges && !isSending && (
            <button type="button" className="link min-h-11 text-sm" onClick={() => { if (window.confirm("تمسح كل التعديلات اللي ما اتنشرتش؟")) { setProblems([]); setClashes([]); setError(""); onDiscard(); } }}>امسح التعديلات</button>
          )}
          <div data-tour="publish" className="flex w-full gap-2 sm:w-auto">
            <a href={asset("/menkhet-admin/preview/")} target="_blank" className="btn btn-paper flex-1 px-4 whitespace-nowrap">معاينة محلية</a>
            <button type="button" className="btn btn-honey flex-1 px-5 whitespace-nowrap" disabled={!hasChanges || isSending || isUploading} onClick={() => void send()}>{isSending && <span aria-hidden="true" className="spinner size-5" />}حفظ ونشر</button>
          </div>
        </div>
      </div>
    </div>
  );
}
