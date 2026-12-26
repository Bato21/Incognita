import { createI18n, resolveLanguage } from '@/i18n';
import { translations } from '@/i18n/translations';

function keyPaths(value: object, prefix = ''): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === 'object' ? keyPaths(child, `${prefix}${key}.`) : [`${prefix}${key}`],
  );
}

test('es and en define the same keys', () => {
  expect(keyPaths(translations.es).sort()).toEqual(keyPaths(translations.en).sort());
});

test('unsupported or missing languages fall back to English', () => {
  expect(resolveLanguage('fr')).toBe('en');
  expect(resolveLanguage(null)).toBe('en');
  expect(resolveLanguage('es')).toBe('es');
});

test('translates into each language', () => {
  expect(createI18n('es').t('home.tagline')).toBe('Tu mapa por descubrir');
  expect(createI18n('en').t('home.tagline')).toBe('Your map to uncover');
});
