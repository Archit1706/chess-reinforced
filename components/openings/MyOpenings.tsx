'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Download, Loader2, Pencil, Plus, Timer, Trash2 } from 'lucide-react';
import { clerkEnabled } from '@/components/auth/AuthButtons';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { authSettled } from '@/lib/auth-settled';
import { MAX_OPENINGS, ownLines, type StoredOpening } from '@/lib/openings/own';
import { toPgn } from '@/lib/openings/pgn';
import { useOwnOpeningsStore } from '@/store/own-openings-store';
import { useUserStore } from '@/store/user-store';
import { ImportForm } from './ImportForm';
import { OpeningTrainer } from './OpeningTrainer';
import { OwnOpeningList } from './OwnOpeningList';

const PATH = '/openings/mine';
const crumbs = [
  { name: 'Openings', path: '/openings' },
  { name: 'My own', path: PATH },
];
const title = 'text-3xl font-extrabold sm:text-5xl';

function download(opening: StoredOpening) {
  const url = URL.createObjectURL(new Blob([toPgn(opening)], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${opening.name.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'opening'}.pgn`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Where the openings are kept, as far as the reader needs to know. */
function KeptWhere({ openings }: { openings: StoredOpening[] }) {
  const guest = useUserStore((s) => !s.user || s.user.id === 'guest');
  if (openings.length === 0) return null;
  const text = guest
    ? `Kept in this browser.${clerkEnabled ? ' Sign in to have them on your other devices.' : ''}`
    : openings.some((o) => o.unsent)
      ? 'Kept in this browser. Not saved to your account yet; that is tried again on your next visit.'
      : 'Saved with your account.';
  return <p className="mt-4 text-sm text-muted-foreground">{text}</p>;
}

/** The list, the form and the trainer. The address says which, so links and the Back button work. */
export function MyOpenings() {
  const router = useRouter();
  const params = useSearchParams();
  const startSession = useUserStore((s) => s.startSession);
  const { openings, ready, refresh, remove, sync } = useOwnOpeningsStore();
  /** The account may know an opening this browser doesn't. */
  const [checked, setChecked] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    startSession();
    refresh();
    void authSettled()
      .then(() => sync())
      .then(() => active && setChecked(true));
    return () => {
      active = false;
    };
  }, [startSession, refresh, sync]);

  const editing = params.get('edit');
  const slug = params.get('opening') ?? editing;
  const adding = params.has('add');
  const opening = openings.find((o) => o.slug === slug);

  if (slug && !opening) {
    const waiting = !ready || !checked;
    return (
      <>
        <Breadcrumbs crumbs={crumbs} />
        <h1 className={title}>{waiting ? 'Opening your lines…' : 'Not found here'}</h1>
        {waiting ? (
          <Loader2 aria-hidden className="mt-6 h-6 w-6 animate-spin text-muted-foreground" />
        ) : (
          <>
            <p className="mt-3 max-w-[60ch] text-muted-foreground">
              This opening isn’t in this browser. It may have been deleted, or added on another device without signing in.
            </p>
            <Button asChild className="mt-5 h-11">
              <Link href={PATH}>See my openings</Link>
            </Button>
          </>
        )}
      </>
    );
  }

  if (adding || (opening && editing)) {
    const path = `${PATH}?${adding ? 'add=1' : `edit=${editing}`}`;
    return (
      <>
        <Breadcrumbs crumbs={[...crumbs, { name: adding ? 'Add' : 'Edit', path }]} />
        <h1 className={title}>{adding ? 'Add an opening' : `Edit ${opening!.name}`}</h1>
        <ImportForm
          key={editing ?? 'add'}
          opening={adding ? undefined : opening}
          onSaved={(saved) => router.replace(`${PATH}?opening=${saved}`)}
          onCancel={() => router.push(opening ? `${PATH}?opening=${opening.slug}` : PATH)}
        />
      </>
    );
  }

  if (opening) {
    const lines = ownLines(opening);
    return (
      <>
        <Breadcrumbs crumbs={[...crumbs, { name: opening.name, path: `${PATH}?opening=${opening.slug}` }]} />
        <h1 className="mb-4 break-words text-2xl font-extrabold sm:text-4xl">{opening.name}</h1>
        {lines.length > 0 ? (
          <OpeningTrainer key={`${opening.slug} ${lines.map((l) => l.id).join()}`} lines={lines} side={opening.side} />
        ) : (
          <p>The moves of this opening can’t be read. Edit it, or delete it and add it again.</p>
        )}
        <div className="mt-8 flex flex-wrap gap-2">
          <Button asChild variant="outline" className="h-11">
            <Link href={`${PATH}?edit=${opening.slug}`}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-11">
            <Link href={`/openings/timed?opening=${opening.slug}`}>
              <Timer className="mr-2 h-4 w-4" />
              Against the clock
            </Link>
          </Button>
          <Button variant="outline" className="h-11" onClick={() => download(opening)}>
            <Download className="mr-2 h-4 w-4" />
            Download PGN
          </Button>
          <Button variant="outline" className="h-11" onClick={() => setRemoving(true)}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
        <Dialog open={removing} onOpenChange={setRemoving}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="break-words px-6 leading-tight sm:pl-0">Delete {opening.name}?</DialogTitle>
              <DialogDescription>
                Its {lines.length === 1 ? 'line' : `${lines.length} lines`} and your progress on them will be gone, on your
                other devices too. Download the PGN first if you may want it back.
              </DialogDescription>
            </DialogHeader>
            {failed && <p role="alert">This browser couldn’t save the change. Its storage may be full or turned off.</p>}
            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => setRemoving(false)}>
                Keep it
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  const done = remove(opening.slug);
                  setFailed(!done);
                  if (!done) return;
                  setRemoving(false);
                  router.replace(PATH);
                }}
              >
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  const full = openings.length >= MAX_OPENINGS;
  return (
    <div className="max-w-3xl">
      <Breadcrumbs crumbs={crumbs} />
      <h1 className={title}>My own openings</h1>
      <p className="mt-3 max-w-[60ch] text-muted-foreground">
        Bring your own lines as PGN and learn them like the openings on this site: move by move, then from memory.
      </p>
      <Button
        className="mt-6 h-11 bg-signal text-ink hover:bg-signal/85"
        disabled={full}
        onClick={() => router.push(`${PATH}?add=1`)}
      >
        <Plus className="mr-2 h-4 w-4" />
        Add an opening
      </Button>
      {full && <p className="mt-2 text-sm">You have {MAX_OPENINGS} openings, which is the most this page keeps. Delete one to add another.</p>}
      {openings.length > 0 && (
        <div className="mt-8">
          <OwnOpeningList openings={openings} />
        </div>
      )}
      <KeptWhere openings={openings} />
    </div>
  );
}
