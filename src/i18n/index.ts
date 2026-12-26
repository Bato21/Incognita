import { useLocales } from 'expo-localization';
import { I18n } from 'i18n-js';

import { translations, type Language } from './translations';

export const DEFAULT_LANGUAGE: Language = 'en';

/** Maps a device language code to a supported one. */
export function resolveLanguage(code: string | null | undefined): Language {
  return code === 'es' || code === 'en' ? code : DEFAULT_LANGUAGE;
}

export function createI18n(language: Language): I18n {
  return new I18n(translations, { locale: language, defaultLocale: DEFAULT_LANGUAGE });
}

/** Follows the device language, including changes made while the app is open. */
export function useI18n(): I18n {
  const locales = useLocales();
  return createI18n(resolveLanguage(locales[0]?.languageCode));
}
