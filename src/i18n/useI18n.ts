import { useCallback, useState } from 'react';
import { Language, TRANSLATIONS, Translations } from './translations';

export interface I18nContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: Translations;
}

export function useI18n(defaultLang: Language = 'en'): I18nContextValue {
  const [lang, setLang] = useState<Language>(defaultLang);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === 'en' ? 'fr' : 'en'));
  }, []);

  return {
    lang,
    setLang,
    toggleLang,
    t: TRANSLATIONS[lang],
  };
}
