/**
 * Daily-streak rules, by local calendar day.
 */

function dayBefore(date: Date): Date {
  const previous = new Date(date);
  previous.setDate(previous.getDate() - 1);
  return previous;
}

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

/** The streak after an activity at `now`, given the previous activity. */
export function streakAfterActivity(current: number, lastActive: Date, now: Date): number {
  if (sameDay(lastActive, now)) return Math.max(current, 1);
  if (sameDay(lastActive, dayBefore(now))) return current + 1;
  return 1;
}

/** The streak to show at `now`: it survives until a whole day is missed. */
export function liveStreak(current: number, lastActive: Date, now: Date): number {
  const alive = sameDay(lastActive, now) || sameDay(lastActive, dayBefore(now));
  return alive ? current : 0;
}

/**
 * Consecutive active days in an oldest-to-newest list of daily counts whose
 * last entry is today. An empty today does not break the streak yet.
 */
export function trailingStreak(dailyCounts: number[]): number {
  let end = dailyCounts.length - 1;
  if (dailyCounts[end] === 0) end--;
  let streak = 0;
  while (end >= 0 && dailyCounts[end] > 0) {
    streak++;
    end--;
  }
  return streak;
}
