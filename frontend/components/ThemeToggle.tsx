"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();

  return (
    <div className="flex items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--panel)] p-1 shadow-sm">
      <button
        type="button"
        onClick={toggleTheme}
        className="grid h-9 w-9 place-items-center rounded-md text-[var(--foreground)] transition hover:bg-[var(--panel-muted)]"
        aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`}
      >
        {resolvedTheme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
      </button>
      <button
        type="button"
        onClick={() => setTheme(theme === "system" ? resolvedTheme : "system")}
        className={`grid h-9 w-9 place-items-center rounded-md transition hover:bg-[var(--panel-muted)] ${
          theme === "system" ? "text-[var(--blue)]" : "text-[var(--muted)]"
        }`}
        aria-label="Use system theme"
      >
        <Monitor size={17} />
      </button>
    </div>
  );
}
