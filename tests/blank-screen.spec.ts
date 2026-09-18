import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

async function openBlank(page: Page) {
  await page.goto("/studio");
  await expect(page.getByText("Saved on this device")).toBeVisible();
  await page.getByRole("button", { name: "Blank screen", exact: true }).click();
}

async function uploadPattern(page: Page) {
  const data = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 800;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#2266cc";
    ctx.fillRect(0, 0, 400, 800);
    ctx.fillStyle = "#ff0000";
    ctx.fillRect(0, 0, 40, 800);
    ctx.fillStyle = "#00ff00";
    ctx.fillRect(360, 0, 40, 800);
    ctx.fillStyle = "#ffff00";
    ctx.fillRect(0, 0, 400, 40);
    ctx.fillStyle = "#ff00ff";
    ctx.fillRect(0, 760, 400, 40);
    ctx.clearRect(150, 300, 100, 200);
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await page
    .getByLabel("Upload screenshot", { exact: true })
    .setInputFiles({
      name: "pattern.png",
      mimeType: "image/png",
      buffer: Buffer.from(data, "base64"),
    });
  await expect(
    page.getByRole("button", { name: /Screenshot added/ }),
  ).toBeVisible();
}

async function downloadPNG(page: Page, format: string) {
  await page.getByLabel("Device format").selectOption(format);
  await page.getByRole("button", { name: "Export", exact: true }).click();
  await page.getByLabel("Just this frame").check();
  const event = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download screenshot", exact: true })
    .click();
  const result = await event;
  return readFile((await result.path())!);
}

async function pixels(page: Page, png: Buffer, positions: [number, number][]) {
  return page.evaluate(
    async ({ data, positions }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext("2d")!;
      context.drawImage(image, 0, 0);
      return positions.map(([x, y]) =>
        Array.from(context.getImageData(x, y, 1, 1).data),
      );
    },
    { data: png.toString("base64"), positions },
  );
}

test("blank mode hides decorations, guards empty exports, and preserves existing copy", async ({
  page,
}) => {
  await openBlank(page);
  await expect(page.getByLabel("The headline", { exact: true })).toHaveCount(0);
  await expect(page.getByLabel("Device frame", { exact: true })).toHaveCount(0);
  await expect(
    page
      .getByTestId("active-artboard")
      .locator("svg text, svg filter, svg image"),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Export", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Add a screenshot to screen 1",
  );
  await expect(
    page.getByRole("button", { name: "Download collection" }),
  ).toBeDisabled();
  await page.getByLabel("Just this frame").check();
  await expect(
    page.getByRole("button", { name: "Download screenshot" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.getByRole("button", { name: "Add screen", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Blank screen", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("button", { name: "Select screen 1", exact: true })
    .click();
  await page
    .getByRole("button", { name: "The editorial", exact: true })
    .click();
  await expect(page.getByLabel("The headline", { exact: true })).toHaveValue(
    "A little less rush.\nA little more you.",
  );
});

test("blank exports preserve aspect ratio and produce opaque RGB PNGs at every preset size", async ({
  page,
}) => {
  await openBlank(page);
  await uploadPattern(page);
  await expect(
    page.getByTestId("active-artboard").locator("svg text, svg filter"),
  ).toHaveCount(0);
  await expect(
    page.getByTestId("active-artboard").locator("svg image"),
  ).toHaveAttribute("preserveAspectRatio", "xMidYMid meet");
  for (const format of [
    { key: "iphone", width: 1242, height: 2688 },
    { key: "iphone69", width: 1320, height: 2868 },
    { key: "ipad", width: 2048, height: 2732 },
    { key: "android", width: 1080, height: 1920 },
  ]) {
    const png = await downloadPNG(page, format.key);
    expect(png.readUInt32BE(16)).toBe(format.width);
    expect(png.readUInt32BE(20)).toBe(format.height);
    expect(png[24]).toBe(8); // Eight bits per color channel.
    expect(png[25]).toBe(2); // RGB, with no alpha channel (not RGBA).
    if (format.key === "android") {
      expect(
        await pixels(page, png, [
          [10, 960],
          [540, 10],
          [540, 1910],
          [540, 960],
        ]),
      ).toEqual([
        [255, 255, 255, 255], // Empty space is white; full image fits without stretching.
        [255, 255, 0, 255], // The top edge survives.
        [255, 0, 255, 255], // The bottom edge survives.
        [255, 255, 255, 255], // Transparent source pixels flatten onto the canvas.
      ]);
    }
  }
  await page.getByRole("button", { name: /Fill canvas/ }).click();
  const cropped = await downloadPNG(page, "android");
  expect(
    await pixels(page, cropped, [
      [10, 960],
      [540, 10],
      [540, 1910],
    ]),
  ).toEqual([
    [255, 0, 0, 255], // Full width, with no bars.
    [34, 102, 204, 255], // Top and bottom edges are cropped, not distorted.
    [34, 102, 204, 255],
  ]);
  await page.screenshot({
    path: "artifacts/blank-screen-desktop.png",
    fullPage: true,
  });
});

test("blank fit and canvas color survive save/import and remain editable on mobile", async ({
  page,
}) => {
  await openBlank(page);
  await uploadPattern(page);
  await page.getByRole("button", { name: /Fill canvas/ }).click();
  await page.getByLabel("Canvas color", { exact: true }).fill("#123456");
  await expect(page.getByText("Saved on this device")).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: /Fill canvas/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Canvas color", { exact: true })).toHaveValue(
    "#123456",
  );
  const project = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("shotlark-project")!),
  );
  project.name = "Screenshot-only project";
  await page
    .getByLabel("Open project file", { exact: true })
    .setInputFiles({
      name: "blank.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(project)),
    });
  await expect(page.getByLabel("Project name")).toHaveValue(
    "Screenshot-only project",
  );
  await expect(
    page.getByRole("button", { name: /Fill canvas/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .getByRole("navigation", { name: "Mobile studio panels" })
    .getByRole("button", { name: "Edit", exact: true })
    .click();
  await page.getByRole("button", { name: /Keep full image/ }).click();
  await page.screenshot({
    path: "artifacts/blank-screen-mobile.png",
    fullPage: true,
  });
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
});
