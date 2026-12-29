'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, Download, Trash2, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useOnline } from '@/hooks/useOnline';
import {
  forgetPages,
  keepEngine,
  keepPages,
  keptPages,
  loadBundle,
  offlineSupported,
} from '@/lib/offline/client';

type Phase = 'loading' | 'unsupported' | 'idle' | 'downloading' | 'failed';

/** Settings: download every lesson for use without a connection. */
export function OfflineCard() {
  const online = useOnline();
  const [phase, setPhase] = useState<Phase>('loading');
  const [lessons, setLessons] = useState<string[]>([]);
  const [kept, setKept] = useState(0);

  const count = useCallback(async (paths: string[]) => {
    const pages = await keptPages();
    setKept(paths.filter((p) => pages.has(p)).length);
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      // Without a registration (data saver, development) nothing could be kept.
      const ready =
        offlineSupported() && (await navigator.serviceWorker.getRegistration().catch(() => null));
      const bundle = ready ? await loadBundle() : null;
      if (!active) return;
      if (!bundle) return setPhase('unsupported');
      const paths = bundle.lessons.map((l) => l.path);
      setLessons(paths);
      await count(paths);
      if (active) setPhase('idle');
    })();
    return () => {
      active = false;
    };
  }, [count]);

  const download = async () => {
    setPhase('downloading');
    setKept(0);
    const failed = await keepPages(lessons, () => setKept((n) => n + 1));
    // Without the engine the built-in opponent still plays.
    const engine = await keepEngine();
    await count(lessons);
    setPhase(failed || !engine ? 'failed' : 'idle');
  };

  const remove = async () => {
    await forgetPages(lessons);
    await count(lessons);
    setPhase('idle');
  };

  const total = lessons.length;
  const complete = total > 0 && kept === total;

  return (
    <Card id="offline">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <WifiOff className="h-5 w-5" />
          Offline use
        </CardTitle>
        <CardDescription>
          Games, puzzles and any lesson you&apos;ve opened already work without a connection. Your
          progress is saved when you&apos;re back online.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {phase === 'loading' && <p className="text-sm text-muted-foreground">Checking this device…</p>}
        {phase === 'unsupported' && (
          <p className="text-sm text-muted-foreground">
            Offline use isn&apos;t ready in this browser. Reload the page to try again; private
            windows and data saver can turn it off.
          </p>
        )}
        {total > 0 && (
          <>
            <p aria-live="polite" className="flex items-center gap-2 text-sm">
              {complete && phase !== 'downloading' && <Check aria-hidden className="h-4 w-4" />}
              {phase === 'downloading' && complete
                ? 'Finishing with the chess engine…'
                : `${kept} of ${total} lessons on this device`}
            </p>
            {phase === 'downloading' && <Progress value={(kept / total) * 100} className="h-2" />}
            {phase === 'failed' && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                Some of it couldn&apos;t be downloaded. Check your connection and free space, then
                try again.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button onClick={download} disabled={!online || phase === 'downloading'}>
                <Download className="mr-2 h-4 w-4" />
                {complete ? 'Update lessons' : 'Download all lessons'}
              </Button>
              {kept > 0 && phase !== 'downloading' && (
                <Button variant="outline" onClick={remove}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Remove
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">Up to 15 MB, so Wi-Fi is best.</p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
