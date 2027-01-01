'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import type { Move } from 'chess.js';
import { BookOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWithOwnLines } from '@/hooks/useOwnLines';
import { useSlipVerdicts } from '@/hooks/useSlipVerdicts';
import { checkGame, openingBook, type GameCheck } from '@/lib/openings/check-game';
import { linePath, numberedFrom, type PracticeLine } from '@/lib/openings/types';
import { SlipCard } from './SlipCard';

/** What happened in the opening, in one sentence. */
export function openingSummary(check: Exclude<GameCheck, { kind: 'slip' | 'other' }>): string {
  const { opening, name } = check.line;
  if (check.kind === 'followed') return `You followed the ${opening} for as long as it lasted (${name}).`;
  return `You knew the ${opening}. Your opponent left it first with ${numberedFrom(check.ply, [check.played])}, where the trainer expects ${check.expected.join(' or ')}.`;
}

/** On a saved game: where it left the opening. Nothing for openings the trainer doesn't have. */
export function GameOpening({ moves, side, lines }: { moves: Move[]; side: 'w' | 'b'; lines: PracticeLine[] }) {
  const all = useWithOwnLines(lines);
  const check = useMemo(() => checkGame(moves, side, openingBook(all, side)), [moves, side, all]);
  const slips = useMemo(() => (check.kind === 'slip' ? [check] : []), [check]);
  const verdicts = useSlipVerdicts(slips);
  if (check.kind === 'other') return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <BookOpen className="h-5 w-5" />
          {check.kind === 'slip' ? 'Where you left the opening' : 'The opening'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {check.kind === 'slip' ? (
          <SlipCard slip={check} verdict={verdicts.get(check)} />
        ) : (
          <p>
            {openingSummary(check)}{' '}
            <Link href={linePath(check.line.id)} className="font-medium text-primary-600 underline underline-offset-4 dark:text-primary-300">
              Drill this line
            </Link>
          </p>
        )}
      </CardContent>
    </Card>
  );
}
