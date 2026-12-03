/** 12-hour label for an hour 0-23, Philippine style: 12MN at midnight, 12NN at noon. */
export function hourLabel(h: number) {
  if (h === 0) return '12MN';
  if (h === 12) return '12NN';
  return h < 12 ? `${h}AM` : `${h - 12}PM`;
}

/**
 * Labels for a strip of reading times: "1AM" style when each falls in its own
 * hour, "12:31" style when two share an hour (live readings come seconds apart).
 */
export function stripLabels(times: Date[]) {
  const hours = times.map((d) => hourLabel(d.getHours()));
  if (new Set(hours).size === hours.length) return hours;
  return times.map(
    (d) => `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`,
  );
}
