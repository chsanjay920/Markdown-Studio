import type { ThemeDefinition } from "@/types";
import { createTheme } from "./base";

export const minimal = createTheme({
  id: "minimal",
  name: "Minimal",
  description: "Clean, airy and distraction-free. Pure typography.",
  category: "professional",
  coverStyle: "minimal",
  tokens: {
    accent: "#18181b",
    accentSoft: "#f4f4f5",
    linkColor: "#18181b",
    inlineCodeText: "#18181b",
  },
  typography: { bodyFont: "inter", headingFont: "inter", lineHeight: 1.7 },
  headings: {
    h1: { scale: 2, weight: 600, letterSpacing: "-0.02em" },
    h2: { scale: 1.5, weight: 600, letterSpacing: "-0.01em" },
  },
});

export const modern = createTheme({
  id: "modern",
  name: "Modern",
  description: "Bold headings, indigo accents and confident spacing.",
  category: "professional",
  coverStyle: "gradient",
  tokens: {
    accent: "#4f46e5",
    accentSoft: "#eef2ff",
    linkColor: "#4338ca",
    headingColor: "#0f1222",
    blockquoteBorder: "#4f46e5",
    blockquoteBackground: "#f5f6ff",
  },
  typography: { bodyFont: "geist", headingFont: "geist" },
  headings: {
    h1: { scale: 2.4, weight: 750, letterSpacing: "-0.03em" },
    h2: { scale: 1.7, weight: 700, letterSpacing: "-0.02em" },
  },
});

export const corporate = createTheme({
  id: "corporate",
  name: "Corporate",
  description: "Trustworthy navy palette for company documents.",
  category: "professional",
  coverStyle: "banded",
  tokens: {
    accent: "#1e3a8a",
    accentSoft: "#eff6ff",
    linkColor: "#1d4ed8",
    headingColor: "#172554",
    tableHeaderBackground: "#1e3a8a",
    tableHeaderText: "#ffffff",
    blockquoteBorder: "#1e3a8a",
  },
  typography: { bodyFont: "ibm-plex", headingFont: "ibm-plex" },
  headings: {
    h2: { scale: 1.5, weight: 700, borderBottom: true },
  },
});

export const business = createTheme({
  id: "business",
  name: "Business",
  description: "Sharp, efficient layout for plans, memos and decks.",
  category: "professional",
  coverStyle: "centered",
  tokens: {
    accent: "#0f766e",
    accentSoft: "#f0fdfa",
    linkColor: "#0f766e",
    headingColor: "#134e4a",
    tableHeaderBackground: "#f0fdfa",
    blockquoteBorder: "#0f766e",
  },
  typography: { bodyFont: "inter", headingFont: "inter" },
  headings: {
    h1: { scale: 2.1, weight: 700 },
    h2: { scale: 1.5, weight: 650, textTransform: "none" },
  },
});

export const academic = createTheme({
  id: "academic",
  name: "Academic",
  description: "Serif body, numbered feel, generous leading for study.",
  category: "academic",
  coverStyle: "centered",
  tokens: {
    accent: "#7c2d12",
    accentSoft: "#fff7ed",
    linkColor: "#9a3412",
    headingColor: "#1c1917",
    blockquoteBorder: "#a8a29e",
  },
  typography: {
    bodyFont: "source-serif",
    headingFont: "source-serif",
    fontSize: 11.5,
    lineHeight: 1.8,
  },
  headings: {
    h1: { scale: 1.9, weight: 700 },
    h2: { scale: 1.45, weight: 700 },
    h3: { scale: 1.2, weight: 700 },
  },
});

export const researchPaper = createTheme({
  id: "research-paper",
  name: "Research Paper",
  description: "LaTeX-inspired: compact serif, tight margins-ready.",
  category: "academic",
  coverStyle: "centered",
  pageBreakBeforeH1: false,
  tokens: {
    accent: "#111827",
    accentSoft: "#f9fafb",
    linkColor: "#1d4ed8",
    headingColor: "#111827",
    codeBackground: "#f9fafb",
  },
  typography: {
    bodyFont: "source-serif",
    headingFont: "source-serif",
    fontSize: 10.5,
    lineHeight: 1.6,
    paragraphSpacing: 0.7,
  },
  headings: {
    h1: { scale: 1.7, weight: 700, marginTop: 1.4, marginBottom: 0.5 },
    h2: { scale: 1.35, weight: 700 },
    h3: { scale: 1.15, weight: 700 },
    h4: { scale: 1, weight: 700 },
  },
  extraCss: `.doc { text-align: justify; hyphens: auto; } .doc h1, .doc h2, .doc h3 { text-align: left; }`,
});

export const resume = createTheme({
  id: "resume",
  name: "Resume",
  description: "Dense, scannable layout tuned for CVs.",
  category: "professional",
  coverStyle: "none",
  tokens: {
    accent: "#0369a1",
    accentSoft: "#f0f9ff",
    linkColor: "#0369a1",
    headingColor: "#0c4a6e",
    borderColor: "#e2e8f0",
  },
  typography: {
    bodyFont: "inter",
    headingFont: "inter",
    fontSize: 10,
    lineHeight: 1.5,
    paragraphSpacing: 0.5,
  },
  headings: {
    h1: { scale: 2, weight: 750, marginTop: 0.4, marginBottom: 0.3, letterSpacing: "-0.02em" },
    h2: {
      scale: 1.15,
      weight: 700,
      textTransform: "uppercase",
      letterSpacing: "0.08em",
      borderBottom: true,
      marginTop: 1.2,
      marginBottom: 0.4,
    },
    h3: { scale: 1.05, weight: 650, marginTop: 0.9, marginBottom: 0.2 },
  },
  extraCss: `.doc ul { margin-top: 0.2em; } .doc li { margin-bottom: 0.15em; }`,
});

export const invoice = createTheme({
  id: "invoice",
  name: "Invoice",
  description: "Crisp tables and totals for billing documents.",
  category: "professional",
  coverStyle: "none",
  tokens: {
    accent: "#111827",
    accentSoft: "#f9fafb",
    headingColor: "#111827",
    tableHeaderBackground: "#111827",
    tableHeaderText: "#ffffff",
    tableStripe: "#f9fafb",
  },
  typography: { bodyFont: "geist", headingFont: "geist", fontSize: 10.5, lineHeight: 1.55 },
  headings: {
    h1: { scale: 2.3, weight: 800, letterSpacing: "-0.02em", marginTop: 0.4 },
    h2: { scale: 1.3, weight: 700, textTransform: "uppercase", letterSpacing: "0.06em" },
  },
  extraCss: `.doc table { font-variant-numeric: tabular-nums; } .doc td:last-child, .doc th:last-child { text-align: right; }`,
});

export const report = createTheme({
  id: "report",
  name: "Report",
  description: "Structured business report with strong section breaks.",
  category: "professional",
  coverStyle: "banded",
  pageBreakBeforeH1: true,
  tokens: {
    accent: "#b91c1c",
    accentSoft: "#fef2f2",
    linkColor: "#b91c1c",
    headingColor: "#18181b",
    blockquoteBorder: "#b91c1c",
    tableHeaderBackground: "#fef2f2",
  },
  typography: { bodyFont: "ibm-plex", headingFont: "ibm-plex", fontSize: 11 },
  headings: {
    h1: { scale: 2.2, weight: 750 },
    h2: { scale: 1.55, weight: 700, borderBottom: true },
  },
});

export const book = createTheme({
  id: "book",
  name: "Book",
  description: "Classic book typesetting with chapter breaks.",
  category: "editorial",
  coverStyle: "centered",
  pageBreakBeforeH1: true,
  tokens: {
    accent: "#44403c",
    accentSoft: "#fafaf9",
    linkColor: "#57534e",
    headingColor: "#292524",
    pageBackground: "#fffefb",
  },
  typography: {
    bodyFont: "merriweather",
    headingFont: "merriweather",
    fontSize: 11,
    lineHeight: 1.9,
    paragraphSpacing: 0,
  },
  headings: {
    h1: { scale: 2, weight: 700, marginTop: 2.2, marginBottom: 1.4 },
    h2: { scale: 1.4, weight: 700, marginTop: 1.8 },
  },
  extraCss: `.doc p + p { text-indent: 1.4em; margin-top: 0; } .doc h1 { text-align: center; }`,
});

export const ebook = createTheme({
  id: "ebook",
  name: "eBook",
  description: "Relaxed reading rhythm optimised for screens.",
  category: "editorial",
  coverStyle: "gradient",
  pageBreakBeforeH1: true,
  tokens: {
    accent: "#7c3aed",
    accentSoft: "#f5f3ff",
    linkColor: "#6d28d9",
    headingColor: "#1e1b4b",
    blockquoteBorder: "#7c3aed",
    blockquoteBackground: "#f5f3ff",
  },
  typography: {
    bodyFont: "source-serif",
    headingFont: "geist",
    fontSize: 12,
    lineHeight: 1.85,
  },
  headings: {
    h1: { scale: 2.2, weight: 700, letterSpacing: "-0.02em" },
  },
});

export const technicalDocs = createTheme({
  id: "technical-docs",
  name: "Technical Docs",
  description: "Developer-documentation styling with rich code blocks.",
  category: "technical",
  coverStyle: "minimal",
  tokens: {
    accent: "#0ea5e9",
    accentSoft: "#f0f9ff",
    linkColor: "#0284c7",
    headingColor: "#0f172a",
    codeBackground: "#0f172a",
    codeText: "#e2e8f0",
    codeBorder: "#1e293b",
    shikiTheme: "one-dark-pro",
    inlineCodeBackground: "#f0f9ff",
    inlineCodeText: "#0369a1",
  },
  typography: { bodyFont: "inter", headingFont: "inter", fontSize: 10.5 },
  headings: {
    h2: { scale: 1.55, weight: 700, borderBottom: true },
  },
});

export const apiDocs = createTheme({
  id: "api-docs",
  name: "API Docs",
  description: "Reference-manual look with monospace flourishes.",
  category: "technical",
  coverStyle: "minimal",
  tokens: {
    accent: "#16a34a",
    accentSoft: "#f0fdf4",
    linkColor: "#15803d",
    headingColor: "#14532d",
    codeBackground: "#fafaf9",
    inlineCodeBackground: "#f0fdf4",
    inlineCodeText: "#15803d",
    tableHeaderBackground: "#f0fdf4",
  },
  typography: { bodyFont: "ibm-plex", headingFont: "roboto-mono", fontSize: 10.5 },
  headings: {
    h1: { scale: 1.9, weight: 700 },
    h2: { scale: 1.4, weight: 700, borderBottom: true },
    h3: { scale: 1.15, weight: 600 },
  },
});

export const proposal = createTheme({
  id: "proposal",
  name: "Proposal",
  description: "Persuasive, polished layout for pitches and offers.",
  category: "professional",
  coverStyle: "gradient",
  tokens: {
    accent: "#c026d3",
    accentSoft: "#fdf4ff",
    linkColor: "#a21caf",
    headingColor: "#4a044e",
    blockquoteBorder: "#c026d3",
    blockquoteBackground: "#fdf4ff",
  },
  typography: { bodyFont: "geist", headingFont: "geist", fontSize: 11.5 },
  headings: {
    h1: { scale: 2.3, weight: 750, letterSpacing: "-0.02em" },
  },
});

export const meetingNotes = createTheme({
  id: "meeting-notes",
  name: "Meeting Notes",
  description: "Fast-scanning layout with prominent task lists.",
  category: "professional",
  coverStyle: "none",
  tokens: {
    accent: "#ea580c",
    accentSoft: "#fff7ed",
    linkColor: "#c2410c",
    headingColor: "#431407",
    blockquoteBorder: "#ea580c",
  },
  typography: { bodyFont: "inter", headingFont: "inter", fontSize: 10.5, lineHeight: 1.6 },
  headings: {
    h1: { scale: 1.9, weight: 700, marginTop: 0.6 },
    h2: { scale: 1.35, weight: 650, marginTop: 1.2 },
  },
  extraCss: `.doc .task-list-item { padding: 0.15em 0; }`,
});

export const newsletter = createTheme({
  id: "newsletter",
  name: "Newsletter",
  description: "Friendly editorial style with color-blocked headings.",
  category: "editorial",
  coverStyle: "banded",
  tokens: {
    accent: "#db2777",
    accentSoft: "#fdf2f8",
    linkColor: "#be185d",
    headingColor: "#500724",
    blockquoteBackground: "#fdf2f8",
    blockquoteBorder: "#db2777",
    tableHeaderBackground: "#fdf2f8",
  },
  typography: { bodyFont: "source-serif", headingFont: "inter", fontSize: 11.5, lineHeight: 1.75 },
  headings: {
    h1: { scale: 2.2, weight: 800, letterSpacing: "-0.02em" },
    h2: { scale: 1.5, weight: 750 },
  },
});

export const portfolio = createTheme({
  id: "portfolio",
  name: "Portfolio",
  description: "Image-forward showcase with wide spacing.",
  category: "creative",
  coverStyle: "gradient",
  tokens: {
    accent: "#0f172a",
    accentSoft: "#f8fafc",
    linkColor: "#0f172a",
    headingColor: "#020617",
  },
  typography: {
    bodyFont: "geist",
    headingFont: "geist",
    fontSize: 11,
    lineHeight: 1.7,
    letterSpacing: 0.01,
  },
  headings: {
    h1: { scale: 2.6, weight: 800, letterSpacing: "-0.04em" },
    h2: { scale: 1.7, weight: 700, letterSpacing: "-0.02em" },
  },
  extraCss: `.doc figure.doc-image { margin: 2em 0; } .doc figure.doc-image img { border-radius: 10px; }`,
});

export const whitepaper = createTheme({
  id: "whitepaper",
  name: "Whitepaper",
  description: "Authoritative long-form layout for deep dives.",
  category: "professional",
  coverStyle: "banded",
  pageBreakBeforeH1: true,
  tokens: {
    accent: "#334155",
    accentSoft: "#f8fafc",
    linkColor: "#1d4ed8",
    headingColor: "#0f172a",
    tableHeaderBackground: "#334155",
    tableHeaderText: "#ffffff",
  },
  typography: { bodyFont: "source-serif", headingFont: "inter", fontSize: 11, lineHeight: 1.75 },
  headings: {
    h1: { scale: 2.1, weight: 750 },
    h2: { scale: 1.5, weight: 700, borderBottom: true },
  },
});

export const magazine = createTheme({
  id: "magazine",
  name: "Magazine",
  description: "Expressive editorial design with dramatic headlines.",
  category: "creative",
  coverStyle: "editorial",
  tokens: {
    accent: "#dc2626",
    accentSoft: "#fef2f2",
    linkColor: "#dc2626",
    headingColor: "#0a0a0a",
    blockquoteBorder: "#dc2626",
    blockquoteText: "#171717",
  },
  typography: { bodyFont: "source-serif", headingFont: "geist", fontSize: 11.5, lineHeight: 1.7 },
  headings: {
    h1: { scale: 2.9, weight: 800, letterSpacing: "-0.04em", marginBottom: 0.5 },
    h2: { scale: 1.8, weight: 750, letterSpacing: "-0.02em" },
  },
  extraCss: `.doc > p:first-of-type::first-letter { font-size: 3.2em; font-weight: 700; float: left; line-height: 0.85; padding-right: 0.12em; }
.doc blockquote { font-size: 1.25em; font-style: italic; border-left-width: 4px; }`,
});

export const elegant = createTheme({
  id: "elegant",
  name: "Elegant",
  description: "Refined serif style with gold accents.",
  category: "creative",
  coverStyle: "centered",
  tokens: {
    accent: "#a16207",
    accentSoft: "#fefce8",
    linkColor: "#854d0e",
    headingColor: "#1c1917",
    pageBackground: "#fffdf8",
    borderColor: "#e7e5e4",
    blockquoteBorder: "#ca8a04",
    blockquoteBackground: "#fffbeb",
  },
  typography: {
    bodyFont: "merriweather",
    headingFont: "source-serif",
    fontSize: 11,
    lineHeight: 1.9,
  },
  headings: {
    h1: { scale: 2.2, weight: 600, letterSpacing: "0.01em" },
    h2: { scale: 1.5, weight: 600 },
  },
  extraCss: `.doc h1::after { content: ""; display: block; width: 3.5em; height: 2px; background: #ca8a04; margin-top: 0.35em; }
.doc hr { border: none; text-align: center; } .doc hr::after { content: "\\2042"; color: #a16207; font-size: 1.1em; }`,
});

export const dark = createTheme({
  id: "dark",
  name: "Dark",
  description: "High-contrast dark canvas with neon accents.",
  category: "creative",
  coverStyle: "gradient",
  isDark: true,
  tokens: {
    pageBackground: "#0b0e14",
    text: "#d6dae3",
    headingColor: "#f4f6fa",
    mutedText: "#8b93a3",
    accent: "#818cf8",
    accentSoft: "#171c2b",
    linkColor: "#a5b4fc",
    borderColor: "#232a3b",
    codeBackground: "#10141f",
    codeText: "#d6dae3",
    codeBorder: "#232a3b",
    inlineCodeBackground: "#1c2233",
    inlineCodeText: "#a5b4fc",
    shikiTheme: "one-dark-pro",
    tableHeaderBackground: "#151a28",
    tableHeaderText: "#f4f6fa",
    tableStripe: "#0f1320",
    tableBorder: "#232a3b",
    blockquoteBackground: "#10141f",
    blockquoteBorder: "#818cf8",
    blockquoteText: "#aab2c2",
  },
  typography: { bodyFont: "geist", headingFont: "geist" },
  headings: {
    h1: { scale: 2.3, weight: 750, letterSpacing: "-0.03em" },
  },
});

export const ALL_THEMES: ThemeDefinition[] = [
  minimal,
  modern,
  corporate,
  business,
  academic,
  researchPaper,
  resume,
  invoice,
  report,
  book,
  ebook,
  technicalDocs,
  apiDocs,
  proposal,
  meetingNotes,
  newsletter,
  portfolio,
  whitepaper,
  magazine,
  elegant,
  dark,
];
