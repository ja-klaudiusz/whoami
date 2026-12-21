"use client";

import { LuMonitor, LuMoon, LuSun } from "react-icons/lu";

import { themes, type Theme } from "@/config/theme";
import { useTheme } from "@/hooks/useTheme";

type ThemeSwitchProps = Readonly<{
  /** The name of the button while each theme is chosen. */
  labels: Readonly<Record<Theme, string>>;
}>;

/** Goes through the themes one by one. It needs scripts, so it is not shown without them. */
export function ThemeSwitch({ labels }: ThemeSwitchProps) {
  const [theme, setTheme] = useTheme();
  const nextTheme = themes[(themes.indexOf(theme) + 1) % themes.length];

  // The styles choose the icon, so the right one shows before the scripts run.
  return (
    <button
      type="button"
      aria-label={labels[theme]}
      onClick={() => setTheme(nextTheme)}
      className="size-11 hover:bg-yellow hover:text-on-yellow noscript:hidden"
    >
      <LuMonitor size={20} aria-hidden="true" className="in-data-theme:hidden" />
      <LuMoon size={20} aria-hidden="true" className="hidden in-data-[theme=dark]:block" />
      <LuSun size={20} aria-hidden="true" className="hidden in-data-[theme=light]:block" />
    </button>
  );
}
