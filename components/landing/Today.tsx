import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import type { useToday } from '@/hooks/useToday';
import type { PlanItem } from '@/lib/today/plan';
import { cn } from '@/lib/utils';

const MARK = {
  todo: 'border-foreground',
  done: 'border-signal bg-signal text-ink',
  idle: 'border-border',
};

function Row({ item }: { item: PlanItem }) {
  const { title, detail, state, href } = item;
  const content = (
    <>
      <span
        aria-hidden
        className={cn('flex h-8 w-8 shrink-0 items-center justify-center border-2 group-hover:border-ink', MARK[state])}
      >
        {state === 'done' && <Check className="h-5 w-5" strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-xl font-bold tracking-[-0.03em] sm:text-2xl">
          {title}
          {state === 'done' && <span className="sr-only"> (done)</span>}
        </span>
        <span className="mt-0.5 block text-muted-foreground group-hover:text-ink/80 group-focus-visible:text-ink/80">
          {detail}
        </span>
      </span>
      {href && <ArrowRight aria-hidden className="h-5 w-5 shrink-0" />}
    </>
  );
  const layout = 'flex items-center gap-4 px-1 py-4 sm:px-3';
  return (
    <li className="border-b border-border">
      {href ? (
        <Link
          href={href}
          className={cn(
            layout,
            'group transition-colors hover:bg-signal hover:text-ink focus-visible:bg-signal focus-visible:text-ink focus-visible:outline-none'
          )}
        >
          {content}
        </Link>
      ) : (
        <div className={layout}>{content}</div>
      )}
    </li>
  );
}

/** A short list of what to do today. Without JavaScript it is a first-day plan. */
export function Today({ plan }: { plan: ReturnType<typeof useToday> }) {
  const { items, done, total, streak, activeToday, failed, retry } = plan;
  const allDone = done === total;
  const days = streak === 1 ? '1 day' : `${streak} days in a row`;

  return (
    <section
      id="today"
      className="container mx-auto grid scroll-mt-16 gap-8 px-4 pt-20 sm:pt-28 lg:grid-cols-[1fr_1.4fr] lg:gap-14"
    >
      <div>
        <h2 className="text-4xl font-extrabold sm:text-6xl">{allDone ? 'Done for today.' : 'Today.'}</h2>
        <p className="mt-4 max-w-[36ch] text-lg text-muted-foreground">
          {allDone
            ? 'That’s the whole list. Anything more is a bonus.'
            : 'A few minutes a day beats a long session once a week.'}
        </p>
        <p className="mt-5 font-semibold">
          <span className="tabular-nums">
            {done} of {total} done
          </span>
          {streak > 0 && (
            <span className="block font-normal text-muted-foreground">
              {activeToday ? `Streak: ${days}.` : `Streak: ${days}. Do one of these to keep it.`}
            </span>
          )}
        </p>
        {failed && (
          <p role="alert" className="mt-3 text-sm">
            Your progress couldn’t be loaded.{' '}
            <button type="button" onClick={retry} className="font-semibold underline underline-offset-4">
              Try again
            </button>
          </p>
        )}
      </div>
      <ul className="border-t-2 border-foreground">
        {items.map((item) => (
          <Row key={item.id} item={item} />
        ))}
      </ul>
    </section>
  );
}
