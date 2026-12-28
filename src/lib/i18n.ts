import { fr } from "./fr";

/** The app speaks French unless the person picks English with the FR / EN switch. */
export type Lang = "fr" | "en";
export const DEFAULT_LANG: Lang = "fr";

let lang: Lang = DEFAULT_LANG;
const listeners = new Set<() => void>();

export const getLang = (): Lang => lang;
export function applyLang(next: Lang): void {
  if (next === lang) return;
  lang = next;
  for (const listener of listeners) listener();
}
export function subscribeLang(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** For dates: months and weekdays in the chosen language. */
export const locale = (): string => (lang === "fr" ? "fr-FR" : "en-US");

type Vars = Record<string, string | number>;

/** The English text is the key; a text without a French line, such as a category the person named, stays as written. */
export function translate(to: Lang, text: string, vars?: Vars): string {
  const base = to === "fr" ? (fr[text] ?? text) : text;
  if (!vars) return base;
  return base.replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole));
}

/** Translates into the current language. In a component, take it from `useT()` so the screen follows the switch. */
export const tr = (text: string, vars?: Vars): string => translate(lang, text, vars);
