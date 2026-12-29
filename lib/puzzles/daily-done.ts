/** Whether this browser solved today's daily puzzle. The puzzle changes at midnight UTC. */

const KEY = 'chess-daily-completed';
const utcDay = () => new Date().toISOString().slice(0, 10);

export function isDailyDone(): boolean {
  try {
    return localStorage.getItem(KEY) === utcDay();
  } catch {
    return false; // storage disabled
  }
}

export function markDailyDone(): void {
  try {
    localStorage.setItem(KEY, utcDay());
  } catch {
    /* storage disabled */
  }
}
