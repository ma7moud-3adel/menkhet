import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
import type { Content } from "../src/lib/types";
import { FakeGitHub, TOKEN } from "./fake-github";

type Catalog = Content["catalog"];
const ADMIN = "menkhet-admin/";

/** A big, noisy phone photo, the kind that must be made smaller. */
const phonePhoto = async (width = 2400, height = 3200) => ({
  name: "IMG_0001.jpg",
  mimeType: "image/jpeg",
  buffer: await sharp({ create: { width, height, channels: 3, background: "#c98a4b", noise: { type: "gaussian", mean: 128, sigma: 20 } } }).jpeg({ quality: 90 }).toBuffer(),
});

async function login(page: Page) {
  const github = await FakeGitHub.install(page);
  await page.goto(ADMIN);
  await page.getByRole("textbox", { name: "التوكن" }).fill(TOKEN);
  await page.getByRole("button", { name: "ادخل" }).click();
  await expect(page.getByRole("heading", { name: "المنتجات" })).toBeVisible();
  return github;
}

const tab = (page: Page, name: string) => page.getByRole("navigation", { name: "أقسام اللوحة" }).getByRole("button", { name }).click();
const publishButton = (page: Page) => page.getByRole("button", { name: "حفظ ونشر" });
async function publish(page: Page) {
  await publishButton(page).click();
  await expect(page.getByText(/اتحفظ/)).toBeVisible();
}

test("login explains the token, refuses the wrong kind, and logout wipes it", async ({ page }) => {
  const github = await FakeGitHub.install(page);
  const leaks: string[] = [];
  page.on("console", (m) => m.text().includes(TOKEN) && leaks.push(m.text()));
  page.on("request", (r) => r.url().includes(TOKEN) && leaks.push(r.url()));
  await page.goto(ADMIN);

  await expect(page.getByText("ma7moud-3adel/menkhet").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /اعمل التوكن/ })).toHaveAttribute("href", /^https:\/\/github\.com\/settings\/personal-access-tokens\/new/);
  await expect(page.getByRole("textbox", { name: "التوكن" })).toHaveAttribute("type", "password");
  await expect(page.locator("header nav, footer")).toHaveCount(0);

  await page.getByRole("textbox", { name: "التوكن" }).fill("ghp_oldstyletokenthatopenseverything");
  await page.getByRole("button", { name: "ادخل" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "github_pat_" })).toBeVisible();

  github.access = "revoked";
  await page.getByRole("textbox", { name: "التوكن" }).fill(TOKEN);
  await page.getByRole("button", { name: "ادخل" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "انتهت" })).toBeVisible();
  github.access = "read";
  await page.getByRole("button", { name: "ادخل" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Read and write" })).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(TOKEN);

  github.access = "write";
  await page.getByRole("button", { name: "ادخل" }).click();
  await expect(page.getByRole("heading", { name: "المنتجات" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "المنتجات" })).toBeVisible();

  await page.getByRole("button", { name: "تسجيل الخروج ومسح التوكن" }).click();
  await expect(page.getByRole("textbox", { name: "التوكن" })).toHaveValue("");
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toContain(TOKEN);
  expect(leaks).toEqual([]);
  expect(github.commits).toHaveLength(0);
});

test("a photo turns the polaroid hoop on, in one commit", async ({ page }) => {
  await page.clock.install();
  const github = await login(page);
  const start = github.head;
  await expect(publishButton(page)).toBeDisabled();

  await page.getByRole("button", { name: "عدّل طارة البولارويد" }).click();
  await page.getByLabel("ضيف صور").setInputFiles([await phonePhoto(), await phonePhoto(900, 900)]);
  const photos = page.getByRole("list", { name: "صور المنتج" }).getByRole("listitem");
  await expect(photos).toHaveCount(2);
  await page.getByRole("button", { name: "خلي صورة 2 الغلاف" }).click();
  await page.getByRole("switch", { name: "ظاهر في الموقع" }).click();
  await publish(page);

  expect(github.commits).toHaveLength(1);
  expect(github.refUpdates).toEqual([{ sha: github.head, force: false }]);
  const commit = github.commits[0]!;
  expect(commit.parent).toBe(start);
  expect(commit.author).toEqual({ name: "Shop Owner", email: "42+owner@users.noreply.github.com" });
  expect(commit.message).not.toMatch(/claude|\bai\b|co-authored/i);

  const piece = github.json<Catalog>("catalog").products.find((p) => p.slug === "polaroid-hoop")!;
  expect(piece.visible).toBe(true);
  expect(piece.images).toHaveLength(2);
  const [cover, second] = piece.images.map(({ id }) => ({ id, ...github.json<Content["sizes"]>("image-sizes")[id]! }));
  expect(cover).toMatchObject({ width: 900, height: 900, widths: [480, 720, 900] });
  expect(second).toMatchObject({ width: 1200, height: 1600, widths: [480, 720, 1200] });
  for (const { id, widths } of [cover!, second!]) {
    for (const width of widths) {
      const photo = github.photo(`public/images/products/${id}-${width}.webp`)!;
      const meta = await sharp(photo).metadata();
      expect(meta).toMatchObject({ format: "webp", width });
      expect(meta.exif).toBeUndefined();
    }
  }
  // Only what changed travels: two data files and six photo sizes.
  expect(commit.tree.map((e) => e.path).filter((p) => p.endsWith(".json")).sort()).toEqual(["src/data/catalog.json", "src/data/image-sizes.json"]);
  expect(commit.tree).toHaveLength(8);

  // Then it follows the deployment to the end.
  github.run = { status: "in_progress", conclusion: null };
  await page.clock.runFor(10_000);
  await expect(page.getByText("الموقع بيتحدّث")).toBeVisible();
  await expect(page.getByRole("link", { name: "تابع النشر على GitHub" })).toHaveAttribute("href", "https://github.com/run/1");
  github.run = { status: "completed", conclusion: "success" };
  await page.clock.runFor(10_000);
  await expect(page.getByText("التعديلات بقت على الموقع")).toBeVisible();
  await expect(publishButton(page)).toBeDisabled();
});

test("a failed deployment is reported, not hidden", async ({ page }) => {
  await page.clock.install();
  const github = await login(page);
  await page.getByRole("switch", { name: "إظهار طارة حرف A" }).click();
  await publish(page);
  github.run = { status: "completed", conclusion: "failure" };
  await page.clock.runFor(10_000);
  await expect(page.getByRole("alert").filter({ hasText: "النشر وقف" })).toBeVisible();
});

test("new piece, price modes, order and hiding", async ({ page }) => {
  const github = await login(page);
  const before = github.json<Catalog>("catalog").products;
  await page.getByRole("button", { name: "منتج جديد" }).click();
  await page.getByLabel("اسم القطعة").fill("طارة القطة");
  await page.getByLabel("القسم", { exact: true }).selectOption({ label: "لوحات بفكرتك" });
  await page.getByLabel("اسم الصفحة في اللينك").fill("cat-hoop");
  await page.getByLabel("وصف في سطر").fill("قطة سودا على قماش أبيض.");
  await page.getByLabel("الحكاية").fill("سطر أول.\nسطر تاني.");
  await page.getByRole("radio", { name: "سعر ثابت" }).check();
  await page.getByLabel("السعر بالجنيه").fill("950");
  await page.getByLabel("ضيف صور").setInputFiles(await phonePhoto(1000, 1300));
  await expect(page.getByRole("list", { name: "صور المنتج" }).getByRole("listitem")).toHaveCount(1);
  await page.getByRole("button", { name: "رجوع للمنتجات" }).click();
  await page.getByRole("button", { name: "نزّل طارة القطة" }).click();
  await page.getByRole("switch", { name: "إظهار لوحة اللوتس" }).click();
  await page.getByRole("button", { name: "عدّل طارة حرف A" }).click();
  await page.getByRole("radio", { name: "إخفاء السعر" }).check();
  await publish(page);

  const after = github.json<Catalog>("catalog").products;
  expect(after).toHaveLength(before.length + 1);
  expect(after[1]).toMatchObject({ slug: "cat-hoop", name: "طارة القطة", category: "custom-art", price: { mode: "fixed", amount: 950 }, story: "سطر أول.\nسطر تاني.", visible: true });
  expect(after[1]!.images[0]!.alt).toBeTruthy();
  expect(after.find((p) => p.slug === "lotus-hoop")!.visible).toBe(false);
  expect(after.find((p) => p.slug === "letter-a-hoop")!.price).toEqual({ mode: "hidden", amount: null });
  expect(github.commits).toHaveLength(1);
});

test("mistakes are named before anything is sent", async ({ page }) => {
  const github = await login(page);
  const writes = github.writes;
  await page.getByRole("switch", { name: "إظهار طارة البولارويد" }).click();
  await page.getByRole("button", { name: "منتج جديد" }).click();
  await page.getByLabel("اسم الصفحة في اللينك").fill("letter-h-hoop");
  await tab(page, "إعدادات الموقع");
  await page.getByLabel("رقم واتساب").fill("0123");
  await page.getByLabel("لينك تيك توك").fill("javascript:alert(1)");
  await publishButton(page).click();
  const problems = page.getByRole("alert").filter({ hasText: "قبل النشر" });
  await expect(problems).toContainText("طارة البولارويد");
  await expect(problems).toContainText("letter-h-hoop");
  await expect(problems).toContainText("رقم واتساب");
  await expect(problems).toContainText("لينك تيك توك");
  await problems.getByRole("button", { name: /طارة البولارويد/ }).click();
  await expect(page.getByLabel("اسم القطعة")).toHaveValue("طارة البولارويد");
  expect(github.writes).toBe(writes);
});

test("categories, reviews, ideas and settings reach their files", async ({ page }) => {
  const github = await login(page);
  await tab(page, "الأقسام");
  await page.getByLabel("اسم القسم").first().fill("طارات بالحروف");
  await page.getByRole("button", { name: "نزّل طارات بالحروف" }).click();
  await page.getByRole("button", { name: "قسم جديد" }).click();
  await page.getByLabel("اسم القسم").last().fill("شنط");

  await tab(page, "رسائل العملاء");
  await page.getByRole("button", { name: "رسالة جديدة" }).click();
  await page.getByLabel("نص الرسالة").first().fill("وصلت وشكلها أحلى من الصورة.");
  await page.getByLabel("اسم العميل").first().fill("م.");
  await page.getByRole("switch", { name: "منشورة" }).first().click();

  await tab(page, "تقدر تطلب إيه");
  await page.getByRole("button", { name: "عدّل بيني وسكارف" }).click();
  const ideas = page.getByRole("list", { name: "الأفكار" }).getByRole("listitem");
  const count = await ideas.count();
  await page.getByLabel("ضيف فكرة بصورة").setInputFiles(await phonePhoto(1600, 1200));
  await expect(ideas).toHaveCount(count + 1);
  await page.getByLabel("اسم الفكرة").last().fill("بيني بالقمر");

  await tab(page, "إعدادات الموقع");
  await page.getByLabel("رقم واتساب").fill("01012345678");
  await page.getByLabel(/لينك استلام الطلبات/).fill("https://example.com/hook");
  await page.getByLabel("القطعة المميزة").selectOption({ label: "جاكيت الجينز" });
  await page.getByLabel("جملة الفوتر").fill("تطريز يدوي من مصر.");
  await page.getByLabel("غيّر اللوجو").setInputFiles(await phonePhoto(800, 800));
  await expect(page.getByText("اللوجو الجديد جاهز")).toBeVisible();
  await publish(page);

  expect(github.commits).toHaveLength(1);
  const { categories } = github.json<Catalog>("catalog");
  expect(categories.map((c) => c.name)).toEqual(["ملابس مطرزة يدوياً", "طارات بالحروف", "هدايا المناسبات", "لوحات بفكرتك", "شنط"]);
  expect(categories[1]!.id).toBe("letters");
  expect(github.json<Content["reviews"]>("reviews").reviews[0]).toMatchObject({ text: "وصلت وشكلها أحلى من الصورة.", author: "م.", published: true });
  const design = github.json<Content["ideas"]>("ideas").groups.find((g) => g.id === "beanies")!.designs.at(-1)!;
  expect(design).toMatchObject({ name: "بيني بالقمر", visible: true });
  expect(await sharp(github.photo(`public/images/custom/${design.image}`)!).metadata()).toMatchObject({ format: "webp", width: 720, height: 720 });
  const site = github.json<Content["site"]>("site");
  expect(site).toMatchObject({ webhookUrl: "https://example.com/hook", footerText: "تطريز يدوي من مصر.", contact: { whatsapp: "201012345678" }, home: { highlight: "denim-jacket" } });
  expect(await sharp(github.photo(`public${site.logo}`)!).metadata()).toMatchObject({ width: 512, height: 512 });
  expect(await sharp(github.photo(`public${site.logoSmall}`)!).metadata()).toMatchObject({ width: 160 });
});

test("drafts survive a reload and can be tried in the preview, off the internet", async ({ page }) => {
  const github = await login(page);
  const writes = github.writes;
  await page.getByRole("button", { name: "عدّل طارة البولارويد" }).click();
  await page.getByLabel("ضيف صور").setInputFiles(await phonePhoto(1000, 1300));
  await expect(page.getByRole("list", { name: "صور المنتج" }).getByRole("listitem")).toHaveCount(1);
  await page.getByRole("switch", { name: "ظاهر في الموقع" }).click();
  await page.getByLabel("اسم القطعة").fill("بولارويد متطرزة");
  await page.reload();
  await expect(page.getByText(/تعديلات لسه ما اتنشرتش/)).toBeVisible();

  const opened = page.waitForEvent("popup");
  await page.getByRole("link", { name: "معاينة" }).click();
  const preview = await opened;
  await expect(preview.getByText("معاينة على جهازك بس")).toBeVisible();
  const card = preview.getByRole("listitem").filter({ hasText: "بولارويد متطرزة" });
  await card.getByRole("link").click();
  await expect(preview.getByRole("heading", { level: 1, name: "بولارويد متطرزة" })).toBeVisible();
  await expect(preview).toHaveURL(/menkhet-admin\/preview/);
  const photo = preview.locator("main button img").first();
  await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(300);

  // An edit in the dashboard shows up when you return to the preview tab.
  await page.getByRole("button", { name: "عدّل بولارويد متطرزة" }).click();
  await page.getByLabel("اسم القطعة").fill("بولارويد بالخيط");
  await preview.bringToFront();
  await preview.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(preview.getByRole("heading", { level: 1, name: "بولارويد بالخيط" })).toBeVisible();
  expect(github.writes).toBe(writes);

  page.on("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "امسح التعديلات" }).click();
  await expect(publishButton(page)).toBeDisabled();
  await page.reload();
  await expect(page.getByRole("button", { name: "عدّل طارة البولارويد" })).toBeVisible();
});

test("two devices: separate edits are kept, clashing ones stop and ask", async ({ page }) => {
  const github = await login(page);
  await page.getByRole("switch", { name: "إظهار طارة حرف A" }).click();
  // A change to another file lands in the middle of publishing.
  github.beforeRefUpdate = () => github.pushFromElsewhere("site", (site: Content["site"]) => void (site.footerText = "من جهاز تاني"));
  await publish(page);
  expect(github.json<Content["site"]>("site").footerText).toBe("من جهاز تاني");
  expect(github.json<Catalog>("catalog").products.find((p) => p.slug === "letter-a-hoop")!.visible).toBe(false);

  await page.getByRole("switch", { name: "إظهار طارة حرف M" }).click();
  github.pushFromElsewhere("catalog", (catalog: Catalog) => void (catalog.products[0]!.name = "اسم من جهاز تاني"));
  const commits = github.refUpdates.length;
  await publishButton(page).click();
  await expect(page.getByRole("alert").filter({ hasText: "من جهاز تاني" })).toBeVisible();
  expect(github.refUpdates).toHaveLength(commits);
  await page.getByRole("button", { name: "هات النسخة المنشورة" }).click();
  await expect(page.getByRole("button", { name: "عدّل اسم من جهاز تاني" })).toBeVisible();
  await expect(publishButton(page)).toBeDisabled();
});

test("browsers that cannot write WebP still upload a small photo", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (done, type, quality) {
      original.call(this, done, type === "image/webp" ? "image/png" : type, quality);
    };
  });
  const github = await login(page);
  await page.getByRole("button", { name: "عدّل طارة البولارويد" }).click();
  await page.getByLabel("ضيف صور").setInputFiles(await phonePhoto(1000, 1300));
  await expect(page.getByRole("list", { name: "صور المنتج" }).getByRole("listitem")).toHaveCount(1);
  await publish(page);
  const { id } = github.json<Catalog>("catalog").products.find((p) => p.slug === "polaroid-hoop")!.images[0]!;
  expect((await sharp(github.photo(`public/images/products/${id}-480.webp`)!).metadata()).format).toBe("jpeg");
});

test("a file that is not a photo is refused with a reason", async ({ page }) => {
  await login(page);
  await page.getByRole("button", { name: "عدّل طارة البولارويد" }).click();
  await page.getByLabel("ضيف صور").setInputFiles({ name: "broken.jpg", mimeType: "image/jpeg", buffer: Buffer.from("not a photo") });
  await expect(page.getByRole("alert").filter({ hasText: "broken.jpg" })).toBeVisible();
});

test("a token that expires mid-work asks for a new one and keeps the draft", async ({ page }) => {
  const github = await login(page);
  await page.getByRole("switch", { name: "إظهار طارة حرف A" }).click();
  github.access = "revoked";
  await publishButton(page).click();
  await expect(page.getByRole("textbox", { name: "التوكن" })).toBeVisible();
  await expect(page.getByRole("alert").filter({ hasText: "انتهت" })).toBeVisible();
  github.access = "write";
  await page.getByRole("textbox", { name: "التوكن" }).fill(TOKEN);
  await page.getByRole("button", { name: "ادخل" }).click();
  await expect(page.getByText(/تعديلات لسه ما اتنشرتش/)).toBeVisible();
});

test("the dashboard fits a phone and every control has a name", async ({ page }) => {
  await login(page);
  for (const name of ["المنتجات", "الأقسام", "رسائل العملاء", "تقدر تطلب إيه", "إعدادات الموقع"]) {
    await tab(page, name);
    await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), name).toBe(0);
    const nameless = await page.locator("button, a, input, select, textarea").evaluateAll((all) =>
      all.filter((e) => !(e.getAttribute("aria-label") || e.textContent?.trim() || (e as HTMLInputElement).labels?.length)).map((e) => e.outerHTML.slice(0, 120)));
    expect(nameless, name).toEqual([]);
  }
});

test("a slow photo lands on its own piece, and publishing waits for it", async ({ page }) => {
  await page.addInitScript(() => {
    const original = window.createImageBitmap;
    window.createImageBitmap = (async (...args: [ImageBitmapSource]) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return original(...args);
    }) as typeof window.createImageBitmap;
  });
  const github = await login(page);
  await page.getByRole("button", { name: "عدّل طارة حرف A" }).click();
  await page.getByLabel("ضيف صور").setInputFiles(await phonePhoto(1000, 1300));
  await page.getByRole("button", { name: "رجوع للمنتجات" }).click();
  await page.getByRole("button", { name: "نزّل طارة حرف H" }).click();
  await page.getByRole("button", { name: "طلّع طارة حرف A" }).click();
  await expect(publishButton(page)).toBeDisabled();
  await expect(publishButton(page)).toBeEnabled();
  await publish(page);
  const { products } = github.json<Catalog>("catalog");
  expect(products.find((p) => p.slug === "letter-a-hoop")!.images).toHaveLength(2);
  expect(products.find((p) => p.slug === "denim-jacket")!.images).toHaveLength(2);
});

test("losing the connection keeps the saved token and offers to try again", async ({ page }) => {
  await login(page);
  await page.context().setOffline(false);
  await page.context().route("https://api.github.com/**", (route) => route.abort());
  await page.reload();
  await expect(page.getByRole("alert").filter({ hasText: "مفيش اتصال" })).toBeVisible();
  await page.context().unroute("https://api.github.com/**");
  await FakeGitHub.install(page);
  await page.getByRole("button", { name: "جرّب تاني" }).click();
  await expect(page.getByRole("heading", { name: "المنتجات" })).toBeVisible();
});

test("a message waiting for the customer's yes stays on this device", async ({ page }) => {
  const github = await login(page);
  await tab(page, "رسائل العملاء");
  await page.getByRole("button", { name: "رسالة جديدة" }).click();
  await page.getByLabel("نص الرسالة").first().fill("رسالة لسه مستنية موافقة");
  await page.getByLabel(/اسم العميل/).first().fill("عميلة تجربة");
  await expect(publishButton(page)).toBeDisabled();
  await tab(page, "إعدادات الموقع");
  await page.getByLabel("جملة الفوتر").fill("جملة جديدة");
  await publish(page);
  expect(JSON.stringify(github.files) + JSON.stringify(github.commits)).not.toMatch(/مستنية موافقة|عميلة تجربة/);
  await page.reload();
  await tab(page, "رسائل العملاء");
  await expect(page.getByLabel("نص الرسالة").first()).toHaveValue("رسالة لسه مستنية موافقة");
  await page.getByRole("switch", { name: "منشورة" }).first().click();
  await publish(page);
  expect(github.json<Content["reviews"]>("reviews").reviews[0]).toMatchObject({ text: "رسالة لسه مستنية موافقة", published: true });
  // Hiding it again takes it out of the public file.
  await page.getByRole("switch", { name: "منشورة" }).first().click();
  await publish(page);
  expect(github.files["src/data/reviews.json"]).not.toContain("مستنية موافقة");
});

test("settling a clash keeps the other edits, and discarding shows what is published", async ({ page }) => {
  const github = await login(page);
  await page.getByRole("button", { name: "عدّل طارة حرف A" }).click();
  await page.getByLabel("اسم القطعة").fill("اسم من هنا");
  await tab(page, "إعدادات الموقع");
  await page.getByLabel("جملة الفوتر").fill("فوتر من هنا");
  github.pushFromElsewhere("catalog", (catalog: Catalog) => void (catalog.products[0]!.name = "اسم من جهاز تاني"));
  await publishButton(page).click();
  await page.getByRole("button", { name: "هات النسخة المنشورة" }).click();
  await expect(page.getByLabel("جملة الفوتر")).toHaveValue("فوتر من هنا");
  await tab(page, "المنتجات");
  await expect(page.getByText("اسم من جهاز تاني")).toBeVisible();
  await expect(page.getByText("اسم من هنا")).toHaveCount(0);

  await page.getByRole("button", { name: "عدّل اسم من جهاز تاني" }).click();
  await page.getByLabel("اسم القطعة").fill("اسم لسه ما اتنشرش");
  await expect(page.getByRole("heading", { name: "اسم لسه ما اتنشرش" })).toBeVisible();
  github.pushFromElsewhere("catalog", (catalog: Catalog) => void (catalog.products[0]!.name = "أحدث اسم"));
  await page.reload();
  await expect(page.getByText("اسم لسه ما اتنشرش")).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "امسح التعديلات" }).click();
  await expect(page.getByText("أحدث اسم")).toBeVisible();
  await expect(publishButton(page)).toBeDisabled();
});

test("odd link names, decimal prices and dropped covers never reach the site", async ({ page }) => {
  const github = await login(page);
  await page.getByRole("button", { name: "منتج جديد" }).click();
  await page.getByLabel("اسم القطعة").fill("طارة قطة");
  await page.getByLabel("السعر بالجنيه").pressSequentially("850.50");
  await page.getByLabel("اسم الصفحة في اللينك").fill("my cat");
  await page.getByLabel("ضيف صور").setInputFiles(await phonePhoto(900, 1200));
  await expect(page.getByRole("list", { name: "صور المنتج" }).getByRole("listitem")).toHaveCount(1);
  await tab(page, "إعدادات الموقع");
  await page.getByLabel("القطعة المميزة").selectOption({ label: "طارة قطة" });
  await tab(page, "الأقسام");
  await page.getByLabel("صورة الغلاف في الرئيسية").first().selectOption({ label: "طارة قطة" });
  await tab(page, "المنتجات");
  await page.getByRole("button", { name: "عدّل طارة قطة" }).click();
  await page.getByLabel("اسم الصفحة في اللينك").fill("cat-hoop");
  await page.getByLabel("ضيف صور").setInputFiles(await phonePhoto(800, 1000));
  await expect(page.getByRole("list", { name: "صور المنتج" }).getByRole("listitem")).toHaveCount(2);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "امسح صورة 1" }).click();
  await publish(page);
  const { products, categories } = github.json<Catalog>("catalog");
  expect(products[0]).toMatchObject({ slug: "cat-hoop", price: { mode: "from", amount: 850 } });
  expect(products[0]!.images.map((image) => image.id)).toEqual([expect.stringMatching(/^(cat-hoop|piece)-[0-9a-f]{8}$/)]);
  expect(categories[0]!.cover.image).toBe("");
  expect(github.json<Content["site"]>("site").home.highlight).toBe("cat-hoop");
});

test("a photo the browser lost stops the publishing, and a deleted piece leaves no photo behind", async ({ page }) => {
  await page.addInitScript(() => {
    const original = window.createImageBitmap;
    window.createImageBitmap = (async (...args: [ImageBitmapSource]) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return original(...args);
    }) as typeof window.createImageBitmap;
  });
  const github = await login(page);
  const before = github.json<Catalog>("catalog").products;
  await page.getByRole("button", { name: "عدّل طارة حرف H" }).click();
  await page.getByLabel("ضيف صور").setInputFiles(await phonePhoto(900, 1200));
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "امسح طارة حرف H" }).click();
  await expect(publishButton(page)).toBeEnabled();
  await page.getByRole("button", { name: "عدّل لوحة اللوتس" }).click();
  await expect(page.getByRole("list", { name: "صور المنتج" }).getByRole("listitem")).toHaveCount(before.find((p) => p.slug === "lotus-hoop")!.images.length);

  await page.getByLabel("ضيف صور").setInputFiles(await phonePhoto(900, 1200));
  await expect(page.getByRole("list", { name: "صور المنتج" }).getByRole("listitem")).toHaveCount(3);
  await page.waitForTimeout(300);
  await page.evaluate(() => new Promise<void>((resolve) => {
    const request = indexedDB.open("menkhet-admin");
    request.onsuccess = () => {
      const change = request.result.transaction("photos", "readwrite");
      change.objectStore("photos").clear();
      change.oncomplete = () => resolve();
    };
  }));
  await page.reload();
  await publishButton(page).click();
  await expect(page.getByRole("alert").filter({ hasText: "ضاعت من المتصفح" })).toBeVisible();
  expect(github.commits).toHaveLength(0);
});

test("the tour opens on the first visit, goes on after login, and can be replayed", async ({ page }) => {
  await FakeGitHub.install(page, { isFirstVisit: true });
  await page.goto(ADMIN);
  const tour = page.getByRole("dialog");
  const next = () => tour.getByRole("button", { name: "التالي" }).click();
  await expect(tour).toContainText("1 من 7");
  await expect(tour.getByRole("button", { name: "التالي" })).toBeFocused();
  await next();
  await expect(tour).toHaveCount(0);
  await expect(page.getByRole("textbox", { name: "التوكن" })).toBeFocused();
  await page.getByRole("textbox", { name: "التوكن" }).fill(TOKEN);
  await page.getByRole("button", { name: "ادخل" }).click();

  const steps: [string, string | RegExp][] = [["المنتجات", "المنتجات"], ["الصور", "طارة حرف H"], ["تقدر تطلب إيه", "تقدر تطلب إيه"], ["رسائل العملاء", "رسائل العملاء"], ["إعدادات الموقع", "إعدادات الموقع"], ["معاينة محلية ولا حفظ ونشر؟", "إعدادات الموقع"]];
  for (const [i, [title, screen]] of steps.entries()) {
    await expect(tour).toContainText(`${i + 2} من 7`);
    await expect(tour.getByRole("heading", { name: title })).toBeVisible();
    await expect(page.locator("h1").first()).toHaveText(screen);
    await expect(page.locator("[data-tour-nav] [aria-pressed=true]")).toBeInViewport({ ratio: 1 });
    // The card is on screen and does not cover what it explains.
    await page.waitForTimeout(450);
    const { ring, card, view } = await page.evaluate(() => {
      const box = (e: Element) => { const { top, bottom, left, right } = e.getBoundingClientRect(); return { top, bottom, left, right }; };
      const ringed = document.querySelector(".tour-ring")!;
      return { ring: box(ringed), card: box(ringed.nextElementSibling!), view: { width: innerWidth, height: innerHeight } };
    });
    expect(card.top, title).toBeGreaterThanOrEqual(0);
    expect(card.bottom, title).toBeLessThanOrEqual(view.height);
    expect(card.left, title).toBeGreaterThanOrEqual(0);
    expect(card.right, title).toBeLessThanOrEqual(view.width);
    expect(ring.bottom <= card.top || ring.top >= card.bottom, title).toBe(true);
    if (i < steps.length - 1) await next();
  }
  await tour.getByRole("button", { name: "السابق" }).click();
  await expect(tour).toContainText("6 من 7");
  await next();
  await expect(tour.getByRole("button", { name: "التالي" })).toHaveCount(0);
  await expect(tour.getByRole("button", { name: "إنهاء الجولة" })).toBeFocused();
  await tour.getByRole("button", { name: "إنهاء الجولة" }).click();
  await expect(tour).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole("heading", { name: "المنتجات" })).toBeVisible();
  await expect(tour).toHaveCount(0);
  await page.getByRole("button", { name: "جولة تعريفية" }).click();
  await expect(tour).toContainText("1 من 7");
  await next();
  await tour.getByRole("button", { name: "السابق" }).click();
  await expect(tour.getByRole("button", { name: "التالي" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(tour).toHaveCount(0);
  await expect(page.getByRole("button", { name: "جولة تعريفية" })).toBeFocused();
  await expect(publishButton(page)).toBeDisabled();
});

test("each piece says whether it is published, a draft or hidden", async ({ page }) => {
  await login(page);
  const piece = (name: string) => page.getByRole("listitem").filter({ hasText: name });
  await expect(piece("طارة حرف A").getByText("منشور", { exact: true })).toBeVisible();
  await expect(piece("طارة البولارويد").getByText("مخفي", { exact: true })).toBeVisible();
  await page.getByRole("switch", { name: "إظهار طارة حرف A" }).click();
  await expect(piece("طارة حرف A").getByText("مخفي", { exact: true })).toBeVisible();
  await expect(piece("طارة حرف A").getByText("مسودة", { exact: true })).toBeVisible();
  await publish(page);
  await expect(piece("طارة حرف A").getByText("مسودة", { exact: true })).toHaveCount(0);
});

test("photos can be dropped in, and a dropped file that is not one is refused", async ({ page }) => {
  await login(page);
  await page.getByRole("button", { name: "عدّل طارة البولارويد" }).click();
  const drop = async (name: string, type: string, data: Buffer) => {
    const transfer = await page.evaluateHandle(([title, mime, text]) => {
      const list = new DataTransfer();
      list.items.add(new File([Uint8Array.from(atob(text!), (c) => c.charCodeAt(0))], title!, { type: mime }));
      return list;
    }, [name, type, data.toString("base64")]);
    await page.locator("label", { hasText: "ضيف صور" }).dispatchEvent("drop", { dataTransfer: transfer });
  };
  await drop("order.pdf", "application/pdf", Buffer.from("not a photo"));
  await expect(page.getByRole("alert").filter({ hasText: "order.pdf" })).toBeVisible();
  const photo = await phonePhoto(1000, 1300);
  await drop("photo.jpg", "image/jpeg", photo.buffer);
  await expect(page.getByRole("list", { name: "صور المنتج" }).getByRole("listitem")).toHaveCount(1);
  await expect(page.getByText(/الصور جاهزة/)).toBeVisible();
});

test("the New Year look is switched on, counts its days, ends, and is switched off", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-12-25T18:00"));
  const github = await login(page);
  const saved = () => github.json<Content["site"]>("site").newYearStart;
  const card = page.getByRole("region", { name: "أجواء راس السنة" });
  const button = card.getByRole("switch", { name: "شغّل أجواء راس السنة" });
  await tab(page, "إعدادات الموقع");
  await expect(button).not.toBeChecked();
  await expect(publishButton(page)).toBeDisabled();

  await button.click();
  await expect(card.getByRole("status")).toContainText("هتظهر للزوار بعد ما تنشر");
  const opened = page.waitForEvent("popup");
  await page.getByRole("link", { name: "معاينة" }).click();
  const preview = await opened;
  await preview.clock.setFixedTime(new Date("2027-12-25T18:00"));
  await expect(preview.locator(".sunlit > [data-new-year]")).toBeAttached();
  await preview.close();
  await publish(page);
  expect(saved()).toBe("2027-12-25");
  await expect(card.getByRole("status")).toContainText("شغالة. فاضل 14 يوم، وهتقف لوحدها");

  await page.clock.setFixedTime(new Date("2028-01-05T10:00"));
  await page.reload();
  await tab(page, "إعدادات الموقع");
  await expect(button).toBeChecked();
  await expect(card.getByRole("status")).toContainText("فاضل 3 أيام");

  await page.clock.setFixedTime(new Date("2028-01-08T00:01"));
  await page.reload();
  await tab(page, "إعدادات الموقع");
  await expect(button).not.toBeChecked();
  await expect(card.getByRole("status")).toContainText("الأسبوعين خلصوا");

  // On again starts two new weeks, and off empties the date.
  await button.click();
  await publish(page);
  expect(saved()).toBe("2028-01-08");
  await button.click();
  await expect(card.getByRole("status")).toContainText("لسه ظاهرة للزوار");
  await publish(page);
  expect(saved()).toBe("");
});
