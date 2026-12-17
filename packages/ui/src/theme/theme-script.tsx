import { type ThemeMode } from "./defaults";
import { sanitizeStorageKey, sanitizeThemeMode } from "./schema";

interface ThemeScriptProps {
  storageKey: string;
  defaultMode?: ThemeMode;
}

/**
 * Pre-hydration script that applies the stored or system theme class on <html>
 * before React mounts, minimizing theme flash without hydration mismatch.
 */
export function ThemeScript({
  storageKey,
  defaultMode = "system",
}: ThemeScriptProps) {
  const safeKey = sanitizeStorageKey(storageKey, "okmart-theme");
  const safeDefault = sanitizeThemeMode(defaultMode, "system");

  const scriptContent = `(function(){try{var k=${JSON.stringify(safeKey)};var d=${JSON.stringify(safeDefault)};var s=window.localStorage.getItem(k);var m=(s==="light"||s==="dark"||s==="system")?s:d;var r=m==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):m;var root=document.documentElement;root.classList.remove("light","dark");root.classList.add(r);root.setAttribute("data-theme",r);root.style.colorScheme=r;}catch(e){}})();`;

  return <script dangerouslySetInnerHTML={{ __html: scriptContent }} />;
}
