import { describe, expect, it } from '@jest/globals';

import { hourLabel, stripLabels } from '../time';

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

describe('stripLabels', () => {
  const at = (h: number, m: number) => new Date(2026, 11, 4, h, m);
  it('uses hours when every reading is in its own hour', () => {
    expect(stripLabels([at(0, 5), at(1, 5), at(13, 0)])).toEqual(['12MN', '1AM', '1PM']);
  });
  it('uses minutes when readings share an hour', () => {
    expect(stripLabels([at(0, 31), at(0, 32), at(13, 5)])).toEqual(['12:31', '12:32', '1:05']);
  });
});
