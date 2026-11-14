import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { translations, getDict } from "../i18n/translations";

const STORAGE_KEY = "@kerala_lottery/language";
const DEFAULT_LANGUAGE = "en";

const LanguageContext = createContext(null);

function resolvePath(path, dict) {
  return path
    .split(".")
    .reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), dict);
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(DEFAULT_LANGUAGE);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved && translations[saved]) setLanguageState(saved);
      })
      .catch(() => {});
  }, []);

  const setLanguage = useCallback((lang) => {
    if (!translations[lang]) return;
    setLanguageState(lang);
    AsyncStorage.setItem(STORAGE_KEY, lang).catch(() => {});
  }, []);

  const t = useCallback(
    (key, vars) => {
      let value = resolvePath(key, getDict(language));
      if (value === undefined) value = resolvePath(key, translations[DEFAULT_LANGUAGE]);
      if (value === undefined) return key;
      if (typeof value === "string" && vars) {
        Object.keys(vars).forEach((name) => {
          value = value.replace(`{${name}}`, vars[name]);
        });
      }
      return value;
    },
    [language],
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
