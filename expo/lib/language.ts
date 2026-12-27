import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState, useSyncExternalStore } from "react";

import { applyLang, getLang, subscribeLang, tr, type Lang } from "./i18n";
import { tabAction } from "./tabs";

const KEY = "smartbiz.language";

let loaded = false;
const loading = AsyncStorage.getItem(KEY)
  .then((saved) => {
    if (saved === "fr" || saved === "en") applyLang(saved);
  })
  .catch(() => {})
  .finally(() => {
    loaded = true;
  });

/** False for the few milliseconds it takes to read the language chosen last time. */
export function useLanguageReady(): boolean {
  const [ready, setReady] = useState(loaded);
  useEffect(() => {
    let mounted = true;
    void loading.then(() => {
      if (mounted) setReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);
  return ready;
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribeLang, getLang, getLang);
}

/** The translator for a component: the screen draws again when the language changes. */
export function useT(): typeof tr {
  useLang();
  return tr;
}

export function setLang(next: Lang): void {
  applyLang(next);
  AsyncStorage.setItem(KEY, next).catch(() => {});
}

/** The + beside the tab bar, named in the current language. */
export function useTabAction() {
  const t = useT();
  return { ...tabAction, title: t(tabAction.title) };
}
