import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings",
  description:
    "Configure Markdown Studio editor preferences, default themes, autosave, and brand kit for your PDF exports.",
  alternates: { canonical: "/settings" },
  robots: { index: false, follow: true },
};

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
