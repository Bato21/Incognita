export const translations = {
  es: {
    home: {
      tagline: 'Tu mapa por descubrir',
      status: 'Versión de preparación',
    },
  },
  en: {
    home: {
      tagline: 'Your map to uncover',
      status: 'Setup build',
    },
  },
} as const;

export type Language = keyof typeof translations;
