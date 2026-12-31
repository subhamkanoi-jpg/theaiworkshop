/**
 * Renders the share image and the app icons from their sources:
 *   scripts/share-card.html -> public/assets/og-the-indian-ai-workshop.jpg
 *   public/favicon.svg      -> public/logo-icon.png, public/apple-touch-icon.png
 *
 * To run:  npm i --no-save playwright && node scripts/render-brand.mjs
 */
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});

const card = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await card.goto(pathToFileURL(join(root, "scripts/share-card.html")).href, {
  waitUntil: "networkidle",
});
await card.evaluate(() => document.fonts.ready);
// JPEG under 300 KB: WhatsApp drops the preview when the image is heavy.
await card.screenshot({
  path: join(root, "public/assets/og-the-indian-ai-workshop.jpg"),
  type: "jpeg",
  quality: 84,
});

const svg = readFileSync(join(root, "public/favicon.svg"), "utf8");
const icons = [
  { size: 512, file: "public/logo-icon.png", background: "transparent" },
  // iOS rounds the corners itself and paints transparency black.
  { size: 180, file: "public/apple-touch-icon.png", background: "#7c1325" },
];
for (const { size, file, background } of icons) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(
    `<style>body{margin:0;background:${background}}svg{display:block;width:100vw;height:100vh}</style>${svg}`,
  );
  await page.screenshot({ path: join(root, file), omitBackground: true });
}

await browser.close();
console.log("Rendered the share image, logo-icon.png and apple-touch-icon.png");
