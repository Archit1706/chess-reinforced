'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LoadError } from '@/components/ui/load-error';
import { useLoad } from '@/hooks/useLoad';
import { useWithOwnLines } from '@/hooks/useOwnLines';
import { useSlipVerdicts } from '@/hooks/useSlipVerdicts';
import { fetchGamesWithMoves } from '@/lib/games/client';
import type { GameDetailDTO } from '@/lib/games/types';
import { checkGame, groupSlips, movesOf, openingBook } from '@/lib/openings/check-game';
import type { PracticeLine } from '@/lib/openings/types';
import { openingSummary } from './GameOpening';
import { SlipCard } from './SlipCard';

const AT_FIRST = 5;
const NO_GAMES: GameDetailDTO[] = [];
const link = 'font-medium underline underline-offset-4';

const day = (game: GameDetailDTO) => new Date(game.createdAt).toLocaleDateString();
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Every saved game against the trainer's openings: the moves to learn first, then the rest. */
export function GamesCheck({ lines: siteLines }: { lines: PracticeLine[] }) {
  const lines = useWithOwnLines(siteLines);
  const { state, retry } = useLoad(fetchGamesWithMoves);
  const [all, setAll] = useState(false);
  const games = state.status === 'ok' ? state.data : NO_GAMES;

  const checked = useMemo(() => {
    const books = { w: openingBook(lines, 'w'), b: openingBook(lines, 'b') };
    return games.map((game) => {
      const side = game.playerColor === 'black' ? 'b' : 'w';
      return { game, check: checkGame(movesOf(game.pgn), side, books[side]) };
    });
  }, [games, lines]);
  const slips = useMemo(() => groupSlips(checked), [checked]);
  const visible = useMemo(() => (all ? slips : slips.slice(0, AT_FIRST)), [all, slips]);
  const verdicts = useSlipVerdicts(useMemo(() => visible.map((s) => s.slip), [visible]));

  if (state.status === 'loading') {
    return (
      <div role="status" aria-label="Loading your games" className="flex justify-center py-20 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }
  if (state.status !== 'ok') return <LoadError what="your games" onRetry={retry} />;
  if (games.length === 0) {
    return (
      <div className="mt-8 border-t-2 border-foreground pt-6">
        <p>You haven’t saved any games yet. Finish one against the computer and it shows up here.</p>
        <Button asChild className="mt-4 h-11">
          <Link href="/play">Play a game</Link>
        </Button>
      </div>
    );
  }

  const stayed = checked.flatMap(({ game, check }) =>
    check.kind === 'opponent' || check.kind === 'followed' ? [{ game, text: openingSummary(check) }] : []
  );
  const others = checked.filter(({ check }) => check.kind === 'other').length;

  return (
    <>
      {slips.length > 0 ? (
        <section className="mt-8">
          <h2 className="text-2xl font-bold sm:text-3xl">Moves to learn</h2>
          <p className="mt-2 text-muted-foreground">
            The yellow arrow is the line’s move, the red one is yours. The most frequent come first.
          </p>
          <ul className="mt-5 border-t-2 border-foreground">
            {visible.map(({ slip, games: played }) => (
              <li key={`${slip.fen} ${slip.played.san}`} className="border-b border-border py-6">
                <SlipCard slip={slip} verdict={verdicts.get(slip)}>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {played.length > 1 && `In ${played.length} games, last on `}
                    {played.length === 1 && 'In your game of '}
                    <Link href={`/games/${played[0].id}`} className={link}>
                      {day(played[0])}
                    </Link>
                  </p>
                </SlipCard>
              </li>
            ))}
          </ul>
          {slips.length > visible.length && (
            <Button variant="outline" className="mt-5 h-11" onClick={() => setAll(true)}>
              Show {slips.length - visible.length} more
            </Button>
          )}
        </section>
      ) : (
        <p className="mt-8 border-t-2 border-foreground pt-6 text-lg">
          {stayed.length > 0
            ? 'You never left a line first. Well remembered.'
            : 'None of these games followed an opening from the trainer. Learn one, then try it against the computer.'}
        </p>
      )}

      {stayed.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Games where you kept to the line</h2>
          <ul className="mt-5 border-t-2 border-foreground">
            {stayed.map(({ game, text }) => (
              <li key={game.id} className="border-b border-border py-3">
                {text}{' '}
                <Link href={`/games/${game.id}`} className={`${link} text-sm text-muted-foreground`}>
                  {day(game)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-10 max-w-[60ch] text-muted-foreground">
        Checked {plural(games.length, 'game')}, the most recent first.{' '}
        {others > 0 && `${plural(others, 'game')} used an opening the trainer doesn’t have. `}
        <Link href="/openings" className={link}>
          See all openings
        </Link>
      </p>
    </>
  );
}
