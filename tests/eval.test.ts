import { describe, expect, it } from 'vitest';
import { formatEvaluation, toWhitePov } from '@/lib/chess';

const white = '4k3/8/8/8/8/8/8/4K2R w - - 0 1';
const black = '4k3/8/8/8/8/8/8/4K2R b - - 0 1';

const shown = (fen: string, cp: number, mate?: number) => {
  const pov = toWhitePov(fen, cp, mate);
  return formatEvaluation(pov.cp, pov.mate);
};

describe('toWhitePov', () => {
  it('keeps White’s scores and flips Black’s', () => {
    expect(shown(white, 500)).toBe('+5.0');
    expect(shown(black, -500)).toBe('+5.0');
    expect(shown(black, 0)).toBe('0.0');
  });
  it('shows a forced mate for the right side', () => {
    expect(shown(white, 0, 3)).toBe('M3');
    expect(shown(black, 0, -3)).toBe('M3');
    expect(shown(black, 0, 2)).toBe('-M2');
  });
});
