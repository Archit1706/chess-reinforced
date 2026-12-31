import { beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '@/app/api/games/route';
import { OPPONENT_IDS, opponentType } from '@/lib/opponents/cast';

const saveGame = vi.hoisted(() => vi.fn(async () => 'id'));
vi.mock('@/lib/games/repository', () => ({ saveGame, getGames: vi.fn(), getGamesWithMoves: vi.fn() }));
vi.mock('@/lib/viewer', () => ({ ensureViewerId: async () => 'me', getViewerId: async () => 'me' }));

const post = (type: string) =>
  POST(
    new Request('http://localhost/api/games', {
      method: 'POST',
      body: JSON.stringify({ pgn: '1. e4 e5', result: '1-0', playerColor: 'w', opponentType: type, opponentElo: 1200 }),
    }) as never
  );

beforeEach(() => saveGame.mockClear());

describe('saving a game', () => {
  it.each(OPPONENT_IDS)('against %s', async (id) => {
    expect((await post(opponentType(id))).status).toBe(201);
    expect(saveGame).toHaveBeenCalledWith('me', expect.objectContaining({ opponentType: opponentType(id) }));
  });

  it('refuses an opponent it doesn’t know', async () => {
    expect((await post('computer:nobody')).status).toBe(400);
    expect(saveGame).not.toHaveBeenCalled();
  });
});
