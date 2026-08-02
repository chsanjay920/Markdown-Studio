import { existsSync } from "fs";
import type { Browser } from "puppeteer-core";

const BASE_ARGS = [
  "--no-sandbox",
  "--disable-setuid-sandbox",
  "--disable-dev-shm-usage",
  "--font-render-hinting=none",
  "--disable-gpu",
];

function isServerless(): boolean {
  return Boolean(
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.VERCEL ||
      process.env.VERCEL_ENV ||
      (process.env.NEXT_RUNTIME === "nodejs" && process.env.AWS_EXECUTION_ENV),
  );
}

function windowsChromeCandidates(): string[] {
  const localAppData = process.env.LOCALAPPDATA ?? "";
  const programFiles = process.env.PROGRAMFILES ?? "C:\\Program Files";
  const programFilesX86 = process.env["PROGRAMFILES(X86)"] ?? "C:\\Program Files (x86)";
  return [
    `${localAppData}\\Google\\Chrome\\Application\\chrome.exe`,
    `${programFiles}\\Google\\Chrome\\Application\\chrome.exe`,
    `${programFilesX86}\\Google\\Chrome\\Application\\chrome.exe`,
    `${programFiles}\\Microsoft\\Edge\\Application\\msedge.exe`,
    `${programFilesX86}\\Microsoft\\Edge\\Application\\msedge.exe`,
  ];
}

async function resolveLocalExecutable(): Promise<string | undefined> {
  try {
    const puppeteer = await import("puppeteer");
    const path = await puppeteer.default.executablePath();
    if (path && existsSync(path)) return path;
  } catch {
    // Bundled Chrome may be missing; fall through.
  }

  if (process.platform === "win32") {
    return windowsChromeCandidates().find((p) => existsSync(p));
  }

  const unixCandidates = [
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/snap/bin/chromium",
  ];
  return unixCandidates.find((p) => existsSync(p));
}

/**
 * Launches headless Chromium for PDF rendering.
 * - Local: Puppeteer-bundled Chrome, then system Chrome/Edge
 * - Vercel/Lambda: @sparticuz/chromium
 */
export async function createServerClient(): Promise<Browser> {
  if (isServerless()) {
    const chromium = (await import("@sparticuz/chromium")).default;
    const puppeteerCore = await import("puppeteer-core");
    const executablePath = await chromium.executablePath();
    return puppeteerCore.default.launch({
      args: [...chromium.args, ...BASE_ARGS, "--single-process", "--no-zygote"],
      defaultViewport: { width: 1280, height: 720 },
      executablePath,
      headless: true,
      timeout: 120_000,
    });
  }

  const executablePath = await resolveLocalExecutable();
  if (!executablePath) {
    throw new Error(
      "Chrome not found for PDF export. Run: npx puppeteer browsers install chrome",
    );
  }

  const puppeteerCore = await import("puppeteer-core");
  return puppeteerCore.default.launch({
    executablePath,
    headless: true,
    timeout: 120_000,
    args: BASE_ARGS,
  });
}
