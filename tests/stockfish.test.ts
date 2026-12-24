import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** Scriptable stand-in for the engine worker. */
class FakeWorker {
  static instances: FakeWorker[] = [];
  onmessage: ((e: { data: string }) => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;
  sent: string[] = [];
  terminated = false;
  /** Engine behaviour: answer the handshake, and answer `stop`. */
  static handshake = true;
  static answersStop = true;
  current = '';

  constructor() {
    FakeWorker.instances.push(this);
  }
  postMessage(command: string) {
    this.sent.push(command);
    if (command === 'isready' && FakeWorker.handshake) this.reply('readyok');
    if (command.startsWith('position fen ')) this.current = command.slice(13);
    if (command === 'stop' && FakeWorker.answersStop) this.reply(`bestmove ${this.current}-move`, 50);
  }
  terminate() {
    this.terminated = true;
  }
  reply(line: string, delay = 0) {
    setTimeout(() => !this.terminated && this.onmessage?.({ data: line }), delay);
  }
}

const load = () => import('@/lib/stockfish');

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.stubGlobal('Worker', FakeWorker);
  FakeWorker.instances = [];
  FakeWorker.handshake = true;
  FakeWorker.answersStop = true;
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function ready() {
  const engine = await load();
  const init = engine.initEngine();
  await vi.advanceTimersByTimeAsync(1);
  expect(await init).toBe(true);
  return engine;
}

describe('stockfish wrapper', () => {
  it('terminates a worker that never becomes ready', async () => {
    FakeWorker.handshake = false;
    const engine = await load();
    const init = engine.initEngine();
    await vi.advanceTimersByTimeAsync(9_000);
    expect(await init).toBe(false);
    expect(FakeWorker.instances[0].terminated).toBe(true);
    expect(engine.isEngineReady()).toBe(false);
  });

  it('never hands a timed-out search’s move to the next search', async () => {
    const engine = await ready();
    const first = engine.analyzePosition('first', 20, 1);
    const second = engine.analyzePosition('second', 20, 1);

    await vi.advanceTimersByTimeAsync(8_100);
    expect((await first).bestMove).toBe('first-move');

    FakeWorker.instances[0].reply('bestmove second-move');
    await vi.advanceTimersByTimeAsync(10);
    expect((await second).bestMove).toBe('second-move');
  });

  it('replaces an engine that ignores stop', async () => {
    FakeWorker.answersStop = false;
    const engine = await ready();
    const search = engine.analyzePosition('stuck', 20, 1);
    await vi.advanceTimersByTimeAsync(10_000);
    expect((await search).bestMove).toBe('');
    expect(FakeWorker.instances[0].terminated).toBe(true);
    expect(engine.isEngineReady()).toBe(false);
  });

  it('can cap how long one search runs', async () => {
    const engine = await ready();
    const search = engine.analyzePosition('capped', 20, 1, 500);
    await vi.advanceTimersByTimeAsync(600);
    expect((await search).bestMove).toBe('capped-move');
  });
});
