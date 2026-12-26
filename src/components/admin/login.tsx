"use client";

import { useState, type FormEvent } from "react";
import { REPO } from "@/lib/admin/github";
import { TextField } from "../fields";
import { TourIcon } from "../icons";
import { Wordmark } from "../wordmark";
import { Alert } from "./parts";

const NEW_TOKEN = `https://github.com/settings/personal-access-tokens/new?${new URLSearchParams({ name: "Site dashboard", target_name: REPO.split("/")[0] ?? "", expires_in: "90", contents: "write" })}`;

type Props = { error: string; busy: boolean; onLogin: (token: string) => void; onRetry?: () => void; onTour: () => void };

export function Login({ error, busy, onLogin, onRetry, onTour }: Props) {
  const [token, setToken] = useState("");
  const [wrongKind, setWrongKind] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    const clean = token.trim();
    // Older tokens open every repository of the account, too much to keep in a browser.
    const isRight = /^github_pat_\w{20,}$/.test(clean);
    setWrongKind(!isRight);
    if (isRight) onLogin(clean);
  }

  return (
    <main className="sunlit min-h-dvh px-5 py-10">
      <div className="mx-auto max-w-xl">
        <div className="flex items-center justify-between gap-4">
          <Wordmark className="text-xl text-bark" />
          <button type="button" className="link inline-flex min-h-11 items-center gap-1.5 text-sm" onClick={onTour}><TourIcon className="size-5" />جولة تعريفية</button>
        </div>
        <h1 className="mt-4 text-5xl">لوحة التحكم</h1>
        <form data-tour="token" onSubmit={submit} noValidate className="mt-6 space-y-4 rounded-3xl bg-paper p-6 shadow-soft sm:p-8">
          <TextField id="token" label="التوكن" type="password" maxLength={400} value={token} onChange={setToken} hint="بيتحفظ على المتصفح ده بس. ما تدخلش من جهاز مش بتاعك." />
          {wrongKind && <Alert>التوكن لازم يبدأ بـ <bdi>github_pat_</bdi>. الأنواع التانية بتفتح كل مشاريعك، فمش بنقبلها هنا.</Alert>}
          {!wrongKind && error && <Alert>{error}</Alert>}
          {onRetry && <button type="button" className="btn btn-paper w-full" onClick={onRetry}>جرّب تاني</button>}
          <button type="submit" className="btn btn-honey w-full" disabled={busy}>{busy && <span aria-hidden="true" className="spinner size-5" />}{busy ? "بنتأكد من التوكن…" : "ادخل"}</button>
        </form>

        <section className="mt-6 rounded-3xl bg-paper/80 p-6 sm:p-8" aria-labelledby="how">
          <h2 id="how" className="text-2xl">أجيب التوكن منين؟</h2>
          <ol className="mt-3 list-decimal space-y-4 ps-6 marker:font-semibold marker:text-bark">
            <li><a href={NEW_TOKEN} target="_blank" rel="noopener noreferrer" className="link">اعمل التوكن من صفحة GitHub</a> وانت داخل بحسابك. هتلاقي جزء من البيانات مكتوب جاهز.</li>
            <li>عند <bdi>Repository access</bdi> اختار <bdi>Only select repositories</bdi>، وبعدها <bdi className="font-semibold">{REPO}</bdi> بس.</li>
            <li>عند <bdi>Permissions</bdi> افتح <bdi>Contents</bdi> وخليها <bdi className="font-semibold">Read and write</bdi>. سيب الباقي زي ما هو.</li>
            <li>دوس <bdi>Generate token</bdi>، انسخ الكلام اللي بيبدأ بـ <bdi>github_pat_</bdi> والصقه فوق.</li>
          </ol>
          <p className="mt-4 text-sm text-cocoa">لما مدة التوكن تخلص اعمل واحد جديد بنفس الخطوات. ولو ضاع منك أو حد شافه، امسحه من نفس الصفحة على GitHub.</p>
        </section>
      </div>
    </main>
  );
}
