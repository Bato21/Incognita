import { render, screen } from '@testing-library/react-native';
import { useLocales } from 'expo-localization';

import HomeScreen from '@/app/index';

jest.mock('expo-localization', () => ({ useLocales: jest.fn() }));

test.each([
  ['es', 'Tu mapa por descubrir'],
  ['en', 'Your map to uncover'],
])('home renders in %s', async (languageCode, tagline) => {
  jest
    .mocked(useLocales)
    .mockReturnValue([{ languageCode }] as unknown as ReturnType<typeof useLocales>);
  await render(<HomeScreen />);
  expect(screen.getByText('Incógnita')).toBeTruthy();
  expect(screen.getByText(tagline)).toBeTruthy();
});
