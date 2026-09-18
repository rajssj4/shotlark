import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";

test("home and studio render without browser errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Good apps deserve",
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "artifacts/home-desktop.png", fullPage: true });
  await page.getByRole("link", { name: "Open the studio" }).click();
  await expect(page.getByLabel("The headline", { exact: true })).toHaveValue(
    "A little less rush.\nA little more you.",
  );
  await expect(page.getByText("Saved on this device")).toBeVisible();
  await page.screenshot({
    path: "artifacts/studio-desktop.png",
    fullPage: true,
  });
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  expect(errors).toEqual([]);
});

test("editing supports grouped undo, redo, screen changes, and persistence", async ({
  page,
}) => {
  await page.goto("/studio");
  const headline = page.getByLabel("The headline", { exact: true });
  await expect(page.getByText("Saved on this device")).toBeVisible();
  await headline.fill("Your next great launch.");
  await expect(
    page
      .getByTestId("active-artboard")
      .getByRole("img", { name: "Your next great launch.", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(headline).toHaveValue("A little less rush.\nA little more you.");
  await page.getByRole("button", { name: "Redo", exact: true }).click();
  await expect(headline).toHaveValue("Your next great launch.");
  await page.getByRole("button", { name: "Duplicate", exact: true }).click();
  await expect(
    page.getByRole("button", { name: /^Select screen/ }),
  ).toHaveCount(5);
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(
    page.getByRole("button", { name: /^Select screen/ }),
  ).toHaveCount(4);
  await page
    .getByRole("button", { name: "Use Blue note palette", exact: true })
    .click();
  await page.getByLabel("Device format").selectOption("android");
  await expect(page.getByText("Saved on this device")).toBeVisible();
  await page.reload();
  await expect(headline).toHaveValue("Your next great launch.");
  await expect(page.getByLabel("Background color")).toHaveValue("#dce6f2");
  await expect(page.getByLabel("Device format")).toHaveValue("android");
});

test("screens can be reordered and collections imported without losing undo", async ({
  page,
}) => {
  await page.goto("/studio");
  await expect(page.getByText("Saved on this device")).toBeVisible();
  await page.getByRole("button", { name: "Manage screens" }).click();
  await page.getByRole("button", { name: "Later", exact: true }).click();
  await page
    .getByRole("button", { name: "Select screen 1", exact: true })
    .click();
  await expect(page.getByLabel("The headline", { exact: true })).toHaveValue(
    "Small rituals.\nWonderful days.",
  );
  await expect(page.getByText("Saved on this device")).toBeVisible();
  const project = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("shotlark-project")!),
  );
  project.name = "Imported collection";
  await page.getByLabel("Open project file", { exact: true }).setInputFiles({
    name: "collection.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(project)),
  });
  await expect(page.getByLabel("Project name")).toHaveValue(
    "Imported collection",
  );
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(page.getByLabel("Project name")).toHaveValue(
    "Sunday — a softer kind of day",
  );
  await page.getByLabel("Open project file", { exact: true }).setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":1}'),
  });
  await expect(page.getByRole("status")).toContainText(
    "valid Shotlark project",
  );
});

test("uploaded screenshots export as full-resolution PNG and a complete ZIP", async ({
  page,
}) => {
  await page.goto("/studio");
  await expect(page.getByText("Saved on this device")).toBeVisible();
  const data = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 400;
    c.height = 850;
    const context = c.getContext("2d")!;
    context.fillStyle = "#e66a47";
    context.fillRect(0, 0, 400, 850);
    context.fillStyle = "#ffffff";
    context.font = "32px Arial";
    context.fillText("YOUR APP", 100, 200);
    return c.toDataURL("image/png").split(",")[1];
  });
  await page.getByLabel("Upload screenshot", { exact: true }).setInputFiles({
    name: "app.png",
    mimeType: "image/png",
    buffer: Buffer.from(data, "base64"),
  });
  await expect(
    page.getByRole("button", { name: /Screenshot added/ }),
  ).toBeVisible();
  await expect(
    page.getByTestId("active-artboard").locator("image"),
  ).toHaveCount(1);
  await page.getByRole("button", { name: "Export", exact: true }).click();
  await page.getByLabel("Just this frame").check();
  const singleDownload = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download screenshot", exact: true })
    .click();
  const png = await readFile((await (await singleDownload).path())!);
  expect(png.subarray(1, 4).toString()).toBe("PNG");
  expect(png.readUInt32BE(16)).toBe(1242);
  expect(png.readUInt32BE(20)).toBe(2688);
  await page.getByRole("button", { name: "Export", exact: true }).click();
  await page.getByLabel("The whole story").check();
  const collectionDownload = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download collection", exact: true })
    .click();
  const zip = await JSZip.loadAsync(
    await readFile((await (await collectionDownload).path())!),
  );
  expect(Object.keys(zip.files)).toHaveLength(4);
  for (const name of Object.keys(zip.files)) {
    const exported = await zip.files[name].async("nodebuffer");
    expect(exported.readUInt32BE(16)).toBe(1242);
    expect(exported.readUInt32BE(20)).toBe(2688);
  }
});

test("mobile home and studio remain usable without horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: "artifacts/home-mobile.png", fullPage: true });
  await page.getByRole("link", { name: "Open the studio" }).click();
  await expect(page.getByTestId("active-artboard")).toBeVisible();
  await page.screenshot({
    path: "artifacts/studio-mobile.png",
    fullPage: true,
  });
  const tabs = page.getByRole("navigation", { name: "Mobile studio panels" });
  await tabs.getByRole("button", { name: "Edit", exact: true }).click();
  await page.screenshot({
    path: "artifacts/studio-mobile-inspector.png",
    fullPage: true,
  });
  await page
    .getByLabel("The headline", { exact: true })
    .fill("Made for small screens.");
  await tabs.getByRole("button", { name: "Design", exact: true }).click();
  await page.screenshot({
    path: "artifacts/studio-mobile-design.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "The classic", exact: true }).click();
  await tabs.getByRole("button", { name: "Canvas", exact: true }).click();
  await expect(
    page
      .getByTestId("active-artboard")
      .getByRole("img", { name: "Made for small screens.", exact: true }),
  ).toBeVisible();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
});

test("Android and iPad exports retain their selected dimensions", async ({
  page,
}) => {
  await page.goto("/studio");
  await expect(page.getByText("Saved on this device")).toBeVisible();
  for (const format of [
    { key: "android", width: 1080, height: 1920 },
    { key: "ipad", width: 2048, height: 2732 },
  ]) {
    await page.getByLabel("Device format").selectOption(format.key);
    await page.getByRole("button", { name: "Export", exact: true }).click();
    await page.getByLabel("Just this frame").check();
    const event = page.waitForEvent("download");
    await page
      .getByRole("button", { name: "Download screenshot", exact: true })
      .click();
    const result = await event;
    await result.saveAs(`artifacts/export-${format.key}.png`);
    const png = await readFile((await result.path())!);
    expect(png.readUInt32BE(16)).toBe(format.width);
    expect(png.readUInt32BE(20)).toBe(format.height);
  }
});
