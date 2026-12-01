/** The waits line (M120): the things a stage makes you wait for, with a countdown, so a wait reads as a plan and not as being stuck. */
export const clock = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Seconds until the next bell starts ringing, given the level clock and the bell timetable (0 only while it rings: the caller decides that). */
export function bellIn(clock: number, first: number, every: number): number {
  if (clock < first) return first - clock;
  return every - ((clock - first) % every);
}

export function waitLine(w: { ferry?: number | null; lunch?: number | null; tram?: number | null; bell?: number | null }): string {
  const parts: string[] = [];
  if (w.ferry !== undefined && w.ferry !== null) parts.push(w.ferry <= 0 ? '⛴ The ferry is in' : `⛴ Next ferry in ${clock(w.ferry)}`);
  if (w.lunch !== undefined && w.lunch !== null) parts.push(w.lunch <= 0 ? '🥪 The Warden is at lunch' : `🥪 Warden's lunch in ${clock(w.lunch)}`);
  if (w.tram !== undefined && w.tram !== null) parts.push(w.tram <= 0 ? '🚋 The tram is in' : `🚋 Next tram in ${clock(w.tram)}`);
  if (w.bell !== undefined && w.bell !== null) parts.unshift(w.bell <= 0 ? '🔔 The bell is ringing' : `🔔 Next bell in ${clock(w.bell)}`);
  return parts.join(' · ');
}
