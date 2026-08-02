import { existsSync } from "fs";
import type { Browser } from "puppeteer-core";

const BASE_ARGS = [
  "--no-sandbox",
  "--disable-setuid-sandbox",
  "--disable-dev-shm-usage",
  "--font-render-hinting=none",
  "--disable-gpu",
];

/** Must match the installed `@sparticuz/chromium-min` major version. */
const CHROMIUM_PACK_VERSION = "149.0.0";

/**
 * Remote Chromium pack for Vercel / Lambda.
 * Override with CHROMIUM_PACK_URL if you host your own copy (faster cold starts).
 */
function chromiumPackUrl(): string {
  if (process.env.CHROMIUM_PACK_URL) return process.env.CHROMIUM_PACK_URL;
  return `https://github.com/Sparticuz/chromium/releases/download/v${CHROMIUM_PACK_VERSION}/chromium-v${CHROMIUM_PACK_VERSION}-pack.x64.tar`;
}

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

let cachedServerlessPath: string | null = null;
let serverlessDownload: Promise<string> | null = null;

async function resolveServerlessExecutable(): Promise<string> {
  if (cachedServerlessPath) return cachedServerlessPath;
  if (!serverlessDownload) {
    serverlessDownload = (async () => {
      const chromium = (await import("@sparticuz/chromium-min")).default;
      const path = await chromium.executablePath(chromiumPackUrl());
      cachedServerlessPath = path;
      return path;
    })().catch((error: unknown) => {
      serverlessDownload = null;
      throw error;
    });
  }
  return serverlessDownload;
}

/**
 * Launches headless Chromium for PDF rendering.
 * - Local: Puppeteer-bundled Chrome, then system Chrome/Edge
 * - Vercel/Lambda: downloads Chromium pack via @sparticuz/chromium-min
 */
export async function createServerClient(): Promise<Browser> {
  const puppeteerCore = await import("puppeteer-core");

  if (isServerless()) {
    const chromium = (await import("@sparticuz/chromium-min")).default;
    const executablePath = await resolveServerlessExecutable();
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

  return puppeteerCore.default.launch({
    executablePath,
    headless: true,
    timeout: 120_000,
    args: BASE_ARGS,
  });
}
