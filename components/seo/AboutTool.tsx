import Link from 'next/link';
import { FaqList } from './FaqList';
import { JsonLd } from './JsonLd';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { breadcrumbLd, faqLd, type Faq } from '@/lib/seo';

interface Props {
  name: string;
  path: string;
  title: string;
  paragraphs: string[];
  links: { href: string; label: string }[];
  faqs: Faq[];
  /** More about the tool, below the text. */
  children?: React.ReactNode;
}

/** What an interactive page is for, in plain text below the tool itself. */
export function AboutTool({ name, path, title, paragraphs, links, faqs, children }: Props) {
  return (
    <>
      <JsonLd graph={[breadcrumbLd([{ name: 'Home', path: '/' }, { name, path }]), faqLd(faqs)]} />
      <div className="container mx-auto mt-12 grid max-w-6xl gap-12 border-t border-border px-4 pt-12 lg:grid-cols-2 lg:gap-16">
        <section>
          <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
          <div className="mt-5 max-w-[60ch] space-y-4 leading-relaxed">
            {paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <ul className="mt-6 space-y-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="font-medium text-primary-600 underline decoration-1 underline-offset-4 hover:decoration-2 dark:text-primary-300"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <FaqList faqs={faqs} />
      </div>
      {children}
      <SiteFooter />
    </>
  );
}
