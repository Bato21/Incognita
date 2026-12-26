import { summarize } from '@/spike/recorder';

test('steady 50 fps', () => {
  const times = Array.from({ length: 151 }, (_, i) => i * 20);
  expect(summarize(times, [2, 4], 7)).toEqual({
    seconds: 3, fps: 50, worst: 50, p95: 20, longest: 20, cpu: 3, calls: 7,
  });
});

test('a frozen second shows up as the worst second', () => {
  const times = [...Array.from({ length: 51 }, (_, i) => i * 20), 2000, 2500, 3000];
  const stats = summarize(times, [], 0);
  expect(stats.worst).toBe(1);
  expect(stats.longest).toBe(1000);
});
