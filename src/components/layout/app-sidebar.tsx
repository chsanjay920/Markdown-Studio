"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  Home,
  Palette,
  Settings,
  Sparkles,
  PanelLeftClose,
  PanelLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/templates", label: "Templates", icon: Palette },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppSidebar() {
  const pathname = usePathname();
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const setCollapsed = useUiStore((s) => s.setSidebarCollapsed);

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-border/60 bg-sidebar/80 text-sidebar-foreground backdrop-blur-xl transition-[width]",
        collapsed ? "w-[64px]" : "w-[240px]",
      )}
    >
      <div className={cn("flex items-center gap-2 px-3 py-4", collapsed && "justify-center")}>
        <div className="flex size-8 items-center justify-center rounded-xl bg-foreground text-background shadow-sm">
          <Sparkles className="size-4" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold tracking-tight">Markdown Studio</div>
            <div className="text-[10px] text-muted-foreground">PDF Document Builder</div>
          </div>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-2">
        {NAV.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          const link = (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                collapsed && "justify-center px-0",
              )}
            >
              <Icon className="size-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
          if (!collapsed) return link;
          return (
            <Tooltip key={item.href}>
              <TooltipTrigger asChild>{link}</TooltipTrigger>
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          );
        })}
      </nav>

      <div className="border-t border-border/50 p-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className={cn("w-full", collapsed && "px-0")}
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <PanelLeft className="size-4" /> : <PanelLeftClose className="size-4" />}
          {!collapsed && <span className="ml-2">Collapse</span>}
        </Button>
        {!collapsed && (
          <div className="mt-2 rounded-lg border border-border/60 bg-muted/40 p-3 text-[11px] text-muted-foreground">
            <div className="mb-1 flex items-center gap-1.5 font-medium text-foreground">
              <FileText className="size-3.5" />
              Tip
            </div>
            Press <kbd className="rounded border bg-background px-1">⌘K</kbd> for the command palette.
          </div>
        )}
      </div>
    </aside>
  );
}
