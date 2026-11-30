import { expect, it } from 'vitest';
import { clearStudioBackground } from '../../lib/creator-png-background';

it('removes white connected to the PNG edges and preserves enclosed highlights', () => {
  const width = 5;
  const rgba = new Uint8Array(width * width * 4).fill(255);
  for (const pixel of [6, 7, 8, 11, 13, 16, 17, 18]) {
    rgba.set([23, 31, 45, 255], pixel * 4);
  }
  clearStudioBackground(rgba, width, width);
  expect(rgba[3]).toBe(0);
  expect(rgba[24 * 4 + 3]).toBe(0);
  expect([...rgba.slice(12 * 4, 13 * 4)]).toEqual([255, 255, 255, 255]);
  expect([...rgba.slice(6 * 4, 7 * 4)]).toEqual([23, 31, 45, 255]);
});
