import type { Content } from "@/lib/types";
import { FILES, PARTS, changedParts, mergeDraft, toJson, withoutLeftovers, type NewFiles } from "./content";

export const REPO = "ma7moud-3adel/menkhet";
const BRANCH = "main";
const API = "https://api.github.com";

type Problem = "token" | "access" | "limit" | "offline" | "moved" | "server";
export class GitHubError extends Error {
  constructor(readonly problem: Problem) {
    super(`GitHub: ${problem}`);
  }
}
/** The same part was changed here and on another device. */
export class ClashError extends Error {
  constructor(readonly parts: (keyof Content)[]) {
    super("The published content changed");
  }
}

function problemFor(response: Response): Problem {
  if (response.status === 401) return "token";
  if (response.status === 409 || response.status === 422) return "moved";
  if (response.status === 429 || response.headers.get("x-ratelimit-remaining") === "0" || response.headers.has("retry-after")) return "limit";
  return response.status === 403 || response.status === 404 ? "access" : "server";
}

async function request(token: string, path: string, options: { method?: string; body?: unknown; raw?: boolean } = {}) {
  let response: Response;
  try {
    response = await fetch(`${API}${path}`, {
      method: options.method ?? "GET",
      // GitHub lets browsers keep answers for a minute, long enough to publish over a newer version.
      cache: "no-store",
      headers: {
        Accept: options.raw ? "application/vnd.github.raw+json" : "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new GitHubError("offline");
  }
  if (!response.ok) throw new GitHubError(problemFor(response));
  return response;
}

async function call<T>(token: string, path: string, options?: { method: string; body: unknown }): Promise<T> {
  return (await request(token, `/repos/${REPO}${path}`, options)).json() as Promise<T>;
}

async function readHead(token: string) {
  const ref = await call<{ object: { sha: string } }>(token, `/git/ref/heads/${BRANCH}`);
  return ref.object.sha;
}

async function readContent(token: string, commit: string): Promise<Content> {
  const entries = await Promise.all(
    PARTS.map(async (part) => {
      const response = await request(token, `/repos/${REPO}/contents/${FILES[part].path}?ref=${commit}`, { raw: true });
      return [part, JSON.parse(await response.text())] as const;
    }),
  );
  return Object.fromEntries(entries) as Content;
}

export const loadPublished = async (token: string) => readContent(token, await readHead(token));

/** Uploads an empty, unattached file: the only way to learn that a token may write before the work is done. */
export const checkCanWrite = (token: string) => call(token, "/git/blobs", { method: "POST", body: { content: "", encoding: "utf-8" } });

function toBase64(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

type Publishing = {
  token: string;
  /** What was published when the draft began. */
  base: Content;
  content: Content;
  files: NewFiles;
  /** Publish the draft's version of parts that also changed elsewhere. */
  overwrite?: boolean;
  onProgress?: (uploaded: number, total: number) => void;
};

/** Sends every change as one commit, so the site is rebuilt once. Returns what is published afterwards. */
export async function publish({ token, base, content, files, overwrite = false, onProgress }: Publishing) {
  const ready = withoutLeftovers(base, content, files);
  const { id, login, name } = await (await request(token, "/user")).json() as { id: number; login: string; name: string | null };
  const author = { name: name || login, email: `${id}+${login}@users.noreply.github.com` };

  const photos = Object.entries(ready.files);
  const tree: { path: string; mode: "100644"; type: "blob"; sha?: string; content?: string }[] = [];
  for (const [i, [path, blob]] of photos.entries()) {
    onProgress?.(i, photos.length);
    const { sha } = await call<{ sha: string }>(token, "/git/blobs", { method: "POST", body: { content: await toBase64(blob), encoding: "base64" } });
    tree.push({ path: `public${path}`, mode: "100644", type: "blob", sha });
  }
  onProgress?.(photos.length, photos.length);

  // The branch can move between reading it and updating it. Then start again from the newer version.
  for (let attempt = 1; ; attempt++) {
    const parent = await readHead(token);
    const published = await readContent(token, parent);
    const merged = mergeDraft(base, ready.content, published);
    if (merged.clashes.length > 0 && !overwrite) throw new ClashError(merged.clashes);

    const parts = changedParts(published, merged.content);
    const commitInfo = await call<{ tree: { sha: string } }>(token, `/git/commits/${parent}`);
    const data = parts.map((part) => ({ path: FILES[part].path, mode: "100644" as const, type: "blob" as const, content: toJson(merged.content[part]) }));
    const { sha: treeSha } = await call<{ sha: string }>(token, "/git/trees", { method: "POST", body: { base_tree: commitInfo.tree.sha, tree: [...tree, ...data] } });
    const message = `Update ${parts.map((part) => FILES[part].commit).join(", ") || "photos"}`;
    const { sha } = await call<{ sha: string }>(token, "/git/commits", { method: "POST", body: { message, tree: treeSha, parents: [parent], author } });
    try {
      await call(token, `/git/refs/heads/${BRANCH}`, { method: "PATCH", body: { sha, force: false } });
      return { commit: sha, content: merged.content };
    } catch (error) {
      if (!(error instanceof GitHubError && error.problem === "moved") || attempt === 3) throw error;
    }
  }
}

export type Deployment = { state: "waiting" | "running" | "done" | "failed"; url?: string };

export async function readDeployment(token: string, commit: string): Promise<Deployment> {
  const path = `/repos/${REPO}/actions/runs?head_sha=${commit}&per_page=1`;
  type Runs = { workflow_runs: { status: string; conclusion: string | null; html_url: string }[] };
  // The token has no Actions permission, but the repository is public, so anyone may read this.
  const response = await request(token, path).catch((error) => {
    if (error instanceof GitHubError && error.problem === "access") return request("", path);
    throw error;
  });
  const run = ((await response.json()) as Runs).workflow_runs[0];
  if (!run) return { state: "waiting" };
  if (run.status !== "completed") return { state: "running", url: run.html_url };
  return { state: run.conclusion === "success" ? "done" : "failed", url: run.html_url };
}
