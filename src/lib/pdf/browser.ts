import puppeteer, { type Browser } from "puppeteer";

/**
 * Launches a headless Chromium for server-side PDF rendering.
 * Uses Puppeteer's bundled Chromium so `npm install` is enough.
 */
export async function createServerClient(): Promise<Browser> {
  return puppeteer.launch({
    headless: true,
    timeout: 120_000,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--font-render-hinting=none",
      "--disable-gpu",
    ],
  });
}
