/** 12-hour label for an hour 0-23, Philippine style: 12MN at midnight, 12NN at noon. */
export function hourLabel(h: number) {
  if (h === 0) return '12MN';
  if (h === 12) return '12NN';
  return h < 12 ? `${h}AM` : `${h - 12}PM`;
}
