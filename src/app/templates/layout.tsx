import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Document Templates",
  description:
    "Start writing faster with Markdown Studio templates: meeting notes, resumes, proposals, technical docs, invoices, and more. Pick a theme and export to PDF.",
  alternates: { canonical: "/templates" },
  openGraph: {
    title: "Markdown Document Templates · Markdown Studio",
    description:
      "Professional Markdown templates for resumes, reports, proposals, API docs, and more.",
  },
};

export default function TemplatesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
