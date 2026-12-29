import type { Faq } from '@/lib/seo';

/** Questions and answers, all visible, so readers and crawlers see the same text. */
export function FaqList({ faqs, title = 'Common questions' }: { faqs: Faq[]; title?: string }) {
  return (
    <section>
      <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
      <dl className="mt-5 border-t-2 border-foreground">
        {faqs.map((f) => (
          <div key={f.q} className="border-b border-border py-5">
            <dt className="font-semibold">{f.q}</dt>
            <dd className="mt-1.5 max-w-[65ch] leading-relaxed text-muted-foreground">{f.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
