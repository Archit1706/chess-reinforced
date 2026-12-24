import { describe, expect, it } from 'vitest';
import { boundedInt, boundedList, secondsUntilUtcMidnight } from '@/lib/input';

describe('request input helpers', () => {
  it('clamps integers and rejects non-numbers', () => {
    expect(boundedInt(1.9, 10)).toBe(1);
    expect(boundedInt(-5, 10)).toBe(0);
    expect(boundedInt(1e30, 10)).toBe(10);
    expect(boundedInt('3', 10)).toBeUndefined();
    expect(boundedInt(NaN, 10)).toBeUndefined();
  });

  it('keeps only the most recent list items', () => {
    expect(boundedList('a,,b,c', 2)).toEqual(['b', 'c']);
    expect(boundedList(null, 2)).toEqual([]);
  });

  it('counts down to the next UTC day', () => {
    expect(secondsUntilUtcMidnight(new Date('2026-03-10T23:59:00Z'))).toBe(60);
    expect(secondsUntilUtcMidnight(new Date('2026-03-10T00:00:00Z'))).toBe(86_400);
  });
});
