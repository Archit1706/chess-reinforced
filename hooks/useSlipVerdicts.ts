'use client';

import { useEffect, useRef, useState } from 'react';
import type { Slip } from '@/lib/openings/check-game';
import { askStockfish, judge, type Verdict } from '@/lib/openings/verdict';

/** Asks Stockfish about each slip in turn. `slips` must be memoized. */
export function useSlipVerdicts(slips: Slip[]) {
  const [verdicts, setVerdicts] = useState<Map<Slip, Verdict | null>>(new Map());
  const asked = useRef(new Set<Slip>());

  useEffect(() => {
    let active = true;
    void (async () => {
      for (const slip of slips) {
        if (asked.current.has(slip)) continue;
        const { since, fen, played, wanted } = slip;
        const answer = await judge({ since, fen, move: played, bookFen: wanted.fen }, askStockfish).catch(() => null);
        if (!active) return;
        asked.current.add(slip);
        setVerdicts((known) => new Map(known).set(slip, answer));
      }
    })();
    return () => {
      active = false;
    };
  }, [slips]);

  return verdicts;
}
