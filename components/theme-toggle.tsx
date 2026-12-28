"use client";
import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { MoonIcon, SunIcon } from "@heroicons/react/24/outline";
const emptySubscribe = () => () => {};
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const isDark = mounted && resolvedTheme === "dark";
  return <button className="theme-switch" type="button" aria-label={isDark ? "切换到亮色模式" : "切换到暗色模式"} title={isDark ? "亮色模式" : "暗色模式"} onClick={() => setTheme(isDark ? "light" : "dark")}>
    {isDark ? <SunIcon aria-hidden="true" /> : <MoonIcon aria-hidden="true" />}
  </button>;
}
