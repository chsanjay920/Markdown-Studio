import type { Metadata } from "next";
import { DashboardPage } from "@/features/dashboard/dashboard-page";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: `${SITE_NAME} — Free Online Markdown to PDF Converter`,
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      {/* Server-rendered for crawlers; visually hidden from the app chrome. */}
      <section className="sr-only" aria-hidden="false">
        <p>
          {SITE_NAME} is a free online Markdown to PDF converter and document builder.
        </p>
        <p>{SITE_DESCRIPTION}</p>
        <ul>
          <li>Convert Markdown to pixel-perfect PDF online</li>
          <li>Live Markdown editor with split preview</li>
          <li>Professional themes for reports, resumes, and docs</li>
          <li>Support for tables, math, Mermaid, and GitHub Flavored Markdown</li>
          <li>Export PDF, HTML, and Markdown</li>
        </ul>
      </section>
      <DashboardPage />
    </>
  );
}
