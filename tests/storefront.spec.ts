import { expect, test, type Page } from "@playwright/test";
import { NEW_YEAR_THEME_ENABLED, isNewYearThemeActive, isNewYearThemeOn, newYearDaysLeft } from "../src/config/seasonal";
import { catalog, ideas, site } from "./content";

const PAGES = ["", "gallery/", "custom/", "reviews/", "about/", "product/letter-h-hoop/", "product/wedding-handkerchief/"];
const SHOWN = catalog.products.filter((p) => p.visible);

/** Records the WhatsApp message instead of leaving the site. */
async function captureWhatsApp(page: Page) {
  await page.context().route(/wa\.me|tiktok\.com/, (route) => route.fulfill({ body: "ok", contentType: "text/html" }));
  return async (action: () => Promise<void>) => {
    const popup = page.waitForEvent("popup");
    await action();
    const opened = await popup;
    await opened.waitForURL(/wa\.me|tiktok\.com/);
    return new URL(opened.url());
  };
}

for (const path of PAGES) {
  test(`/${path} loads cleanly with no sideways scroll`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
    page.on("pageerror", (e) => problems.push(e.message));
    page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("h1")).toHaveCount(1);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    expect(problems).toEqual([]);
  });
}

test("gallery shows every visible piece and filters by category only", async ({ page }) => {
  await page.goto("gallery/");
  const cards = page.locator("main a[href*='/product/']");
  await expect(cards).toHaveCount(SHOWN.length);
  await expect(page.locator("main [role=group]")).toHaveCount(1);
  await expect(page.locator("main [role=group] button")).toHaveText(["الكل", "طارات الحروف", "ملابس مطرزة يدوياً", "هدايا المناسبات", "لوحات بفكرتك"]);

  for (const { id, name } of catalog.categories) {
    await page.getByRole("button", { name }).click();
    await expect(cards).toHaveCount(SHOWN.filter((p) => p.category === id).length);
    await expect(page).toHaveURL(new RegExp(`category=${id}$`));
  }
  await page.reload();
  await expect(cards).toHaveCount(SHOWN.filter((p) => p.category === "custom-art").length);
  await page.getByRole("button", { name: "الكل" }).click();
  await expect(cards).toHaveCount(SHOWN.length);
});

test("the site is light, and the page never scrolls sideways past a slider", async ({ page }) => {
  await page.goto("");
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe("rgb(255, 255, 255)");
  const track = page.getByRole("region", { name: "من شغل منخت" });
  // Every piece except the one in the hero and the highlighted one.
  await expect(track.getByRole("listitem")).toHaveCount(SHOWN.length - 2);
});

test("slider arrows walk to the end and back", async ({ page, isMobile }) => {
  test.skip(isMobile, "phones swipe");
  await page.goto("custom/");
  const track = page.getByRole("region", { name: "بيني وسكارف" });
  const next = page.getByRole("button", { name: "التالي في بيني وسكارف" });
  const back = page.getByRole("button", { name: "السابق في بيني وسكارف" });
  const last = track.getByRole("heading").last();
  await expect(back).toHaveAttribute("aria-disabled", "true");
  await expect(last).not.toBeInViewport();
  await next.click();
  await expect(back).toHaveAttribute("aria-disabled", "false");
  await expect(async () => {
    await next.click();
    await expect(next).toHaveAttribute("aria-disabled", "true", { timeout: 700 });
  }).toPass();
  await expect(last).toBeInViewport();
  await back.click();
  await expect(next).toHaveAttribute("aria-disabled", "false");
});

test("every idea has its picture, and none carries the old badge", async ({ page }) => {
  await page.goto("custom/");
  await expect(page.getByText("تصميم مقترح")).toHaveCount(0);
  const designs = ideas.groups.flatMap((g) => g.designs);
  await expect(page.getByRole("link", { name: /^اطلب فكرة زي دي/ })).toHaveCount(designs.length);
  for (const { image } of designs) expect((await page.context().request.get(`images/custom/${image}`)).status(), image).toBe(200);
});

test("an unknown filter in the link falls back to the full gallery", async ({ page }) => {
  await page.goto("gallery/?category=nope");
  await expect(page.locator("main a[href*='/product/']")).toHaveCount(SHOWN.length);
});

test("cart survives a reload and sends the whole order to WhatsApp", async ({ page }) => {
  const capture = await captureWhatsApp(page);
  const drawer = page.getByRole("dialog", { name: "سلتك" });

  await page.goto("product/red-bandana/");
  await page.getByRole("button", { name: "أضف للسلة" }).click();
  await expect(drawer).toBeVisible();
  await drawer.getByRole("button", { name: "زوّد عدد الباندانة الحمرا" }).click();
  await drawer.getByLabel("الاسم أو الحرف أو اللون اللي عاوزه").fill("لون أخضر & ورد أبيض");
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();

  await page.goto("product/itachi-hoop/");
  await page.getByRole("button", { name: "أضف للسلة" }).click();
  await page.reload();
  await page.getByRole("button", { name: /افتح السلة، فيها 3/ }).click();

  await drawer.getByRole("button", { name: "ابعت الطلب على واتساب" }).click();
  await expect(drawer.getByText("اكتب اسمك عشان نعرف بنكلم مين")).toBeVisible();
  await expect(drawer.getByLabel(/^اسمك/)).toBeFocused();

  await drawer.getByLabel(/^اسمك/).fill("سارة");
  await drawer.getByLabel(/موبايلك/).fill("123");
  await drawer.getByRole("button", { name: "ابعت الطلب على واتساب" }).click();
  await expect(drawer.getByText("الرقم ناقص أو فيه غلطة، راجعه")).toBeVisible();
  await drawer.getByLabel(/موبايلك/).fill("٠١٠١٢٣٤٥٦٧٨");

  const url = await capture(() => drawer.getByRole("button", { name: "ابعت الطلب على واتساب" }).click());
  const text = url.searchParams.get("text") ?? "";
  for (const part of ["الباندانة الحمرا (العدد 2)", "لون أخضر & ورد أبيض", "لوحة إيتاتشي (العدد 1)", "الإجمالي المبدئي: 700 جنيه", "الاسم: سارة", "/menkhet/product/red-bandana/"]) {
    expect(text).toContain(part);
  }
  await drawer.getByRole("button", { name: "بعته، فضّي السلة" }).click();
  await expect(drawer.getByText("السلة لسه فاضية")).toBeVisible();
});

test("a damaged saved cart does not break the page", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("menkhet-cart", '[{"slug":"gone","quantity":1,"note":""},{"slug":5},"x"]'));
  await page.goto("");
  await page.getByRole("button", { name: "افتح السلة", exact: true }).click();
  await expect(page.getByText("السلة لسه فاضية")).toBeVisible();
});

test("order one like it carries the name and link", async ({ page }) => {
  const capture = await captureWhatsApp(page);
  await page.goto("product/lotus-hoop/");
  const url = await capture(() => page.getByRole("link", { name: "اطلب واحدة زيها" }).click());
  expect(url.searchParams.get("text")).toContain("لوحة اللوتس");
  expect(url.searchParams.get("text")).toContain("/product/lotus-hoop/");
});

test("product photos open in a lightbox and close with Escape", async ({ page }) => {
  await page.goto("product/denim-jacket/");
  await page.getByRole("button", { name: "صورة 2 من 2" }).click();
  await page.getByRole("button", { name: /كبّر صورة/ }).click();
  const lightbox = page.getByRole("dialog", { name: /صور جاكيت الجينز/ });
  await expect(lightbox).toBeVisible();
  await expect(lightbox.getByAltText(/من قدام/)).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(lightbox).toBeHidden();
});

test("an idea opens the form already filled, and the form sends it", async ({ page }) => {
  const capture = await captureWhatsApp(page);
  await page.goto("custom/");
  await page.getByRole("link", { name: "اطلب فكرة زي دي: بيني باللافندر والنحلة" }).click();
  await expect(page.getByLabel(/عاوز إيه/)).toHaveValue("بيني وسكارف");
  await expect(page.locator("#order")).toContainText("فكرة زي: بيني باللافندر والنحلة");
  await expect(page.getByRole("heading", { name: "احكي لنا فكرتك" })).toBeInViewport();
  const submit = page.getByRole("button", { name: "ابعت الفكرة على واتساب" });
  // The chosen picture already says what they want, so only the name is missing.
  await submit.click();
  await expect(page.locator("#order-name")).toBeFocused();
  await page.locator("#order-name").fill("كريم");
  const url = await capture(() => submit.click());
  expect(url.searchParams.get("text")).toContain("عاوز: بيني وسكارف");
  expect(url.searchParams.get("text")).toContain("فكرة زي: بيني باللافندر والنحلة");
});

test("without a picture the form asks for the idea", async ({ page }) => {
  await page.goto("custom/?idea=beanie-daisies");
  await page.getByRole("button", { name: "شيلها" }).click();
  await page.getByRole("button", { name: "ابعت الفكرة على واتساب" }).click();
  await expect(page.getByLabel(/احكي لنا الفكرة/)).toBeFocused();
  await page.getByRole("link", { name: "اطلب فكرة زي دي: بيني بالمارجريت" }).click();
  await expect(page.locator("#order")).toContainText("فكرة زي: بيني بالمارجريت");
});

test("mobile menu navigates and closes", async ({ page, isMobile }) => {
  test.skip(!isMobile, "desktop shows the links in the header");
  await page.goto("");
  await page.getByRole("button", { name: "افتح القائمة" }).click();
  await page.getByRole("dialog", { name: "القائمة" }).getByRole("link", { name: "المعرض" }).click();
  await expect(page).toHaveURL(/gallery/);
  await expect(page.getByRole("dialog", { name: "القائمة" })).toBeHidden();
});

test("choosing another idea keeps what was already written", async ({ page }) => {
  await page.goto("custom/?idea=beanie-daisies");
  await page.getByLabel(/احكي لنا الفكرة/).fill("وردة دهبي");
  await page.getByRole("link", { name: "اطلب فكرة زي دي: توت باج بعباد الشمس" }).click();
  await expect(page.getByLabel(/عاوز إيه/)).toHaveValue("شنط توت باج");
  await expect(page.getByLabel(/احكي لنا الفكرة/)).toHaveValue("وردة دهبي");
});

test("what is typed before the page finishes loading stays in the form", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/*.js", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("custom/?idea=beanie-daisies", { waitUntil: "commit" });
  await page.getByLabel(/لأنهي مناسبة/).selectOption({ index: 1 });
  const occasion = await page.getByLabel(/لأنهي مناسبة/).inputValue();
  await page.getByLabel("اسمك").fill("كريم");
  await page.getByLabel(/محتاجها يوم إيه/).fill("2027-02-14");
  const details = page.getByLabel(/احكي لنا الفكرة/);
  await details.fill("وردة دهبي");
  release();

  // The picture named in the link appears once the page is ready.
  await expect(page.locator("#order")).toContainText("فكرة زي: بيني بالمارجريت");
  await expect(details).toBeFocused();
  await details.pressSequentially(" كبيرة");
  await expect(details).toHaveValue("وردة دهبي كبيرة");

  const capture = await captureWhatsApp(page);
  const url = await capture(() => page.getByRole("button", { name: "ابعت الفكرة على واتساب" }).click());
  const message = url.searchParams.get("text");
  for (const part of ["وردة دهبي كبيرة", "كريم", occasion, "فكرة زي: بيني بالمارجريت"]) expect(message).toContain(part);
  await expect(page.getByLabel(/محتاجها يوم إيه/)).toHaveValue("2027-02-14");
});

test("the Back button closes the cart", async ({ page }) => {
  await page.goto("gallery/");
  await page.getByRole("link", { name: /طارة حرف A/ }).click();
  await page.getByRole("button", { name: "أضف للسلة" }).click();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "المعرض" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "سلتك" })).toBeHidden();
});

test("dragging text out of a field keeps the cart open, a backdrop click closes it", async ({ page, isMobile }) => {
  test.skip(isMobile, "the drawer covers the whole phone screen");
  await page.goto("product/red-bandana/");
  await page.getByRole("button", { name: "أضف للسلة" }).click();
  const drawer = page.getByRole("dialog", { name: "سلتك" });
  const field = await drawer.getByLabel(/^اسمك/).boundingBox();
  await page.mouse.move((field?.x ?? 0) + 40, (field?.y ?? 0) + 20);
  await page.mouse.down();
  await page.mouse.move(1000, 400);
  await page.mouse.up();
  await expect(drawer).toBeVisible();
  await page.mouse.click(1000, 400);
  await expect(drawer).toBeHidden();
});

test("a filter that arrives in a link is visible", async ({ page }) => {
  await page.goto("gallery/?category=custom-art");
  await expect(page.getByRole("button", { name: "لوحات بفكرتك" })).toBeInViewport();
});

test("TikTok order copies the message first", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const capture = await captureWhatsApp(page);
  await page.goto("product/lotus-hoop/");
  const url = await capture(() => page.getByRole("button", { name: "أو كلمنا رسالة على تيك توك" }).click());
  expect(url.pathname).toBe("/@menkhet");
  await expect(page.getByText(/نسخنا لك رسالة/)).toBeVisible();
});

test("the reviews page shows messages only, never product photos", async ({ page }) => {
  await page.goto("reviews/");
  await expect(page.locator("main img")).toHaveCount(0);
});

test("the hero shows real craft tools as light WebP cutouts, and no flat drawn flowers", async ({ page }) => {
  await page.goto("");
  const tools = page.locator("main img[src*='/images/craft/']");
  await expect(tools).toHaveCount(4);
  let bytes = 0;
  for (const src of await tools.evaluateAll((images) => images.map((image) => (image as HTMLImageElement).src))) {
    expect(src).toMatch(/\/(scissors|spool-honey|spool-blue|thimble)\.webp$/);
    bytes += (await (await page.request.get(src)).body()).length;
  }
  expect(bytes).toBeLessThan(130_000);
  // Decoration must not get in the way of the piece behind it.
  await page.locator("main a[href*='/product/lotus-hoop']").first().click({ position: { x: 8, y: 120 } });
  await expect(page).toHaveURL(/product\/lotus-hoop/);
});

test("the New Year look follows its switch and stays inside the hero", async ({ page }) => {
  await page.goto("");
  const isOn = isNewYearThemeActive(site.newYearStart);
  await expect(page.locator("[data-new-year]")).toHaveCount(isOn ? 1 : 0);
  await expect(page.locator(".sunlit > [data-new-year]")).toHaveCount(isOn ? 1 : 0);
  await page.locator(".sunlit").getByRole("link", { name: "شوف المعرض" }).click();
  await expect(page).toHaveURL(/\/gallery\/$/);
  await expect(page.locator("[data-new-year]")).toHaveCount(0);
});

test("the New Year look lasts fourteen days", () => {
  test.skip(NEW_YEAR_THEME_ENABLED, "the code's own switch wins over the saved date");
  const daysAgo = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toLocaleDateString("en-CA");
  };
  expect([0, 1, 13, 14, 40].map((days) => isNewYearThemeActive(daysAgo(days)))).toEqual([true, true, true, false, false]);
  expect([0, 13, 14].map((days) => newYearDaysLeft(daysAgo(days)))).toEqual([14, 1, 0]);
  // Pages built well after the end do not carry it any more.
  expect(["", daysAgo(0), daysAgo(14), daysAgo(40)].map((start) => isNewYearThemeOn(start))).toEqual([false, true, true, false]);
  expect(isNewYearThemeActive("")).toBe(false);
  expect(isNewYearThemeActive(daysAgo(-1))).toBe(false);
});
