import { readFileSync } from "node:fs";
import type { Page, Route } from "@playwright/test";

/** Not a real token. Joined here so secret scanners do not mistake it for one. */
export const TOKEN = ["github", "pat", "TESTTESTTESTTESTTESTTEST"].join("_");
const API = "https://api.github.com";
const REPO = "/repos/ma7moud-3adel/menkhet";
const DATA = ["catalog", "ideas", "reviews", "site", "image-sizes"].map((name) => `src/data/${name}.json`);

type TreeEntry = { path: string; mode: string; type: string; sha?: string; content?: string };
type Commit = { sha: string; parent: string; message: string; author: { name: string; email: string }; tree: TreeEntry[] };

/** Stands in for api.github.com: one branch, its data files, and everything the dashboard sends. */
export class FakeGitHub {
  head = "1".repeat(40);
  files = Object.fromEntries(DATA.map((path) => [path, readFileSync(path, "utf8")]));
  blobs = new Map<string, Buffer>();
  commits: Commit[] = [];
  refUpdates: { sha: string; force?: boolean }[] = [];
  run: { status: string; conclusion: string | null } | null = null;
  writes = 0;
  /** What the token is allowed to do. */
  access: "write" | "read" | "none" | "revoked" = "write";
  /** Someone else pushes just before the branch is moved. */
  beforeRefUpdate?: () => void;
  private trees = new Map<string, { base: string; tree: TreeEntry[] }>();

  static async install(page: Page, { isFirstVisit = false } = {}) {
    const github = new FakeGitHub();
    if (!isFirstVisit) await page.addInitScript(() => localStorage.setItem("menkhet-admin-tour", "done"));
    github.pushFromElsewhere("catalog", (catalog: { products: { slug: string; visible: boolean; images: unknown[] }[] }) => {
      // One piece always waits for its photo, whatever the real catalog holds.
      const piece = catalog.products.find((p) => p.slug === "polaroid-hoop");
      if (piece) Object.assign(piece, { visible: false, images: [] });
    });
    github.pushFromElsewhere("site", (site: { newYearStart?: string }) => void (site.newYearStart = ""));
    await page.context().route(`${API}/**`, (route) => github.answer(route));
    return github;
  }

  json<T = Record<string, never>>(name: string): T {
    return JSON.parse(this.files[`src/data/${name}.json`] ?? "null") as T;
  }

  /** A change made from another device. */
  pushFromElsewhere<T>(name: string, change: (data: T) => void) {
    const data = this.json<T>(name);
    change(data);
    this.files[`src/data/${name}.json`] = `${JSON.stringify(data, null, 2)}\n`;
    this.head = String(Number(this.head[0]) + 1).repeat(40);
  }

  photo(path: string) {
    const entry = this.commits.at(-1)?.tree.find((e) => e.path === path);
    return this.blobs.get(entry?.sha ?? "");
  }

  private async answer(route: Route) {
    const request = route.request();
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
    const reply = (status: number, body: unknown = {}) => route.fulfill({ status, headers, contentType: "application/json", body: typeof body === "string" ? body : JSON.stringify(body) });
    if (request.method() === "OPTIONS") return reply(204, "");

    const url = new URL(request.url());
    const path = url.pathname;
    const method = request.method();
    if (request.headers().authorization !== `Bearer ${TOKEN}` || this.access === "revoked") return reply(401, { message: "Bad credentials" });
    if (path === "/user") return reply(200, { id: 42, login: "owner", name: "Shop Owner" });
    if (this.access === "none") return reply(404, { message: "Not Found" });
    if (method !== "GET") {
      if (this.access === "read") return reply(403, { message: "Resource not accessible by personal access token" });
      this.writes++;
    }

    const body = request.postDataJSON() as Record<string, never> | null;
    switch (`${method} ${path.replace(REPO, "")}`) {
      case "GET /git/ref/heads/main":
        return reply(200, { object: { sha: this.head } });
      case `GET /git/commits/${this.head}`:
        return reply(200, { sha: this.head, tree: { sha: `tree-of-${this.head}` } });
      case "POST /git/blobs": {
        const { content, encoding } = body as unknown as { content: string; encoding: BufferEncoding };
        const sha = `blob-${this.blobs.size}`;
        this.blobs.set(sha, Buffer.from(content, encoding));
        return reply(201, { sha });
      }
      case "POST /git/trees": {
        const { base_tree, tree } = body as unknown as { base_tree: string; tree: TreeEntry[] };
        const sha = `tree-${this.trees.size}`;
        this.trees.set(sha, { base: base_tree, tree });
        return reply(201, { sha });
      }
      case "POST /git/commits": {
        const { message, tree, parents, author } = body as unknown as { message: string; tree: string; parents: string[]; author: Commit["author"] };
        const sha = String(this.commits.length + 5).repeat(40).slice(0, 40);
        this.commits.push({ sha, message, parent: parents.join(), author, tree: this.trees.get(tree)?.tree ?? [] });
        return reply(201, { sha, html_url: `https://github.com/commit/${sha}` });
      }
      case "PATCH /git/refs/heads/main": {
        this.beforeRefUpdate?.();
        this.beforeRefUpdate = undefined;
        const update = body as unknown as { sha: string; force?: boolean };
        const commit = this.commits.find((c) => c.sha === update.sha);
        if (commit?.parent !== this.head) return reply(422, { message: "Update is not a fast forward" });
        this.refUpdates.push(update);
        this.head = update.sha;
        for (const { path: file, content } of commit.tree) if (content !== undefined) this.files[file] = content;
        return reply(200, { object: { sha: this.head } });
      }
      case "GET /actions/runs":
        return reply(200, { workflow_runs: this.run && url.searchParams.get("head_sha") === this.head ? [{ ...this.run, html_url: "https://github.com/run/1" }] : [] });
    }
    const file = path.replace(`${REPO}/contents/`, "");
    if (method === "GET" && this.files[file] !== undefined && url.searchParams.get("ref") === this.head) return reply(200, this.files[file]);
    return reply(404, { message: `Not Found: ${method} ${path}` });
  }
}
