"use client";

import { AppShell } from "@/components/layout/app-shell";
import { useSettingsStore } from "@/stores/settings-store";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { THEME_LIST } from "@/themes";
import type { ThemeId } from "@/types";
import { toast } from "sonner";
import { useRef } from "react";

export default function SettingsPage() {
  const settings = useSettingsStore();
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <AppShell title="Settings">
      <div className="mx-auto max-w-2xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Settings</h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            Editor preferences and brand kit.
          </p>
        </header>

        <section className="space-y-4 rounded-2xl border border-border/60 bg-background/60 p-5 backdrop-blur">
          <h2 className="text-sm font-semibold">Editor</h2>
          <div className="space-y-2">
            <Label>Default theme</Label>
            <Select
              value={settings.defaultThemeId}
              onValueChange={(v) => settings.setDefaultThemeId(v as ThemeId)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {THEME_LIST.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Editor font size ({settings.editorFontSize}px)</Label>
            <input
              type="range"
              min={12}
              max={20}
              value={settings.editorFontSize}
              onChange={(e) => settings.setEditorFontSize(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label>Word wrap</Label>
            <Switch checked={settings.wordWrap} onCheckedChange={settings.setWordWrap} />
          </div>
          <div className="flex items-center justify-between">
            <Label>Line numbers</Label>
            <Switch checked={settings.lineNumbers} onCheckedChange={settings.setLineNumbers} />
          </div>
          <div className="flex items-center justify-between">
            <Label>Scroll sync</Label>
            <Switch checked={settings.scrollSync} onCheckedChange={settings.setScrollSync} />
          </div>
          <div className="space-y-2">
            <Label>Autosave interval ({settings.autosaveIntervalMs / 1000}s)</Label>
            <input
              type="range"
              min={1000}
              max={10000}
              step={500}
              value={settings.autosaveIntervalMs}
              onChange={(e) => settings.setAutosaveIntervalMs(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-border/60 bg-background/60 p-5 backdrop-blur">
          <h2 className="text-sm font-semibold">Brand kit</h2>
          <div className="space-y-2">
            <Label>Company name</Label>
            <Input
              value={settings.brandKit.companyName}
              onChange={(e) => settings.setBrandKit({ companyName: e.target.value })}
              placeholder="Acme Inc."
            />
          </div>
          <div className="space-y-2">
            <Label>Primary color</Label>
            <Input
              type="color"
              value={settings.brandKit.primaryColor}
              onChange={(e) => settings.setBrandKit({ primaryColor: e.target.value })}
              className="h-10 w-20 p-1"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label>Show logo on cover</Label>
            <Switch
              checked={settings.brandKit.showLogoOnCover}
              onCheckedChange={(v) => settings.setBrandKit({ showLogoOnCover: v })}
            />
          </div>
          <div className="flex items-center gap-3">
            {settings.brandKit.logoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.brandKit.logoDataUrl}
                alt="Logo"
                className="h-10 max-w-[140px] object-contain"
              />
            ) : (
              <div className="text-xs text-muted-foreground">No logo uploaded</div>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  settings.setBrandKit({ logoDataUrl: String(reader.result) });
                  toast.success("Logo uploaded");
                };
                reader.readAsDataURL(file);
              }}
            />
            <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              Upload logo
            </Button>
            {settings.brandKit.logoDataUrl && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => settings.setBrandKit({ logoDataUrl: null })}
              >
                Remove
              </Button>
            )}
          </div>
        </section>

        <section className="space-y-3 rounded-2xl border border-border/60 bg-background/60 p-5 backdrop-blur">
          <h2 className="text-sm font-semibold">Digital signature</h2>
          <p className="text-xs text-muted-foreground">
            Placeholder for certificate-based PDF signing. Export encryption (password) is available
            in the Export dialog today.
          </p>
          <Button type="button" variant="outline" disabled>
            Configure signature (soon)
          </Button>
        </section>
      </div>
    </AppShell>
  );
}
