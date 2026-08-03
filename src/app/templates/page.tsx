"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/app-shell";
import { STARTER_TEMPLATES } from "@/templates/starters";
import { THEME_LIST } from "@/themes";
import { useDocumentsStore } from "@/stores/documents-store";
import { Badge } from "@/components/ui/badge";

export default function TemplatesPage() {
  const createDocument = useDocumentsStore((s) => s.createDocument);
  const router = useRouter();

  return (
    <AppShell title="Templates">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:space-y-10 sm:px-6 sm:py-8">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Templates</h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            Start from a polished starter, or pick a professional document theme.
          </p>
        </header>

        <section>
          <h2 className="mb-4 text-sm font-semibold tracking-tight">Starter documents</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {STARTER_TEMPLATES.map((t, i) => (
              <motion.button
                key={t.id}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.03 * i }}
                onClick={() =>
                  void createDocument({
                    title: t.name,
                    content: t.content,
                    themeId: t.themeId,
                  }).then((doc) => router.push(`/editor/${doc.id}`))
                }
                className="rounded-2xl border border-border/60 bg-background/60 p-5 text-left backdrop-blur transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="mb-2 text-base font-semibold">{t.name}</div>
                <p className="text-sm text-muted-foreground">{t.description}</p>
              </motion.button>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-sm font-semibold tracking-tight">Document themes</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {THEME_LIST.map((theme) => (
              <div
                key={theme.id}
                className="overflow-hidden rounded-2xl border border-border/60 bg-background/60 backdrop-blur"
              >
                <div
                  className="h-24"
                  style={{
                    background: `linear-gradient(135deg, ${theme.tokens.accent} 0%, ${theme.tokens.accentSoft} 45%, ${theme.tokens.pageBackground} 100%)`,
                  }}
                />
                <div className="p-4">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="font-semibold">{theme.name}</span>
                    <Badge variant="secondary" className="text-[10px]">
                      {theme.category}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{theme.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
