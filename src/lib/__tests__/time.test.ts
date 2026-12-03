import { describe, expect, it } from '@jest/globals';

import { hourLabel } from '../time';

describe('hourLabel', () => {
  it.each([
    [0, '12MN'],
    [1, '1AM'],
    [11, '11AM'],
    [12, '12NN'],
    [13, '1PM'],
    [23, '11PM'],
  ])('%i -> %s', (h, label) => {
    expect(hourLabel(h)).toBe(label);
  });
});
