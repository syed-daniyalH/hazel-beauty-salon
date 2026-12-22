import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import { resolveHazelImageProps } from "@/lib/hazel-media";
import { HAZEL_INFO, HAZEL_JOURNAL } from "@/lib/hazel-data";
import { buildPageMetadata } from "@/lib/seo";

type Params = Promise<{ slug: string }>;

function findArticle(slug: string) {
  return HAZEL_JOURNAL.find((article) => article.id === slug);
}

export const dynamicParams = false;

export function generateStaticParams() {
  return HAZEL_JOURNAL.map((article) => ({ slug: article.id }));
}

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const article = findArticle(slug);

  if (!article) {
    return {};
  }

  return buildPageMetadata({
    title: article.title,
    description: article.summary,
    path: `/beauty-journal/${article.id}`,
    image: article.image,
  });
}

export default async function JournalArticlePage({ params }: { params: Params }) {
  const { slug } = await params;
  const article = findArticle(slug);

  if (!article) {
    notFound();
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const related = HAZEL_JOURNAL.filter((entry) => entry.id !== article.id).slice(0, 2);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.summary,
    articleSection: article.category,
    image: [article.image.startsWith("http") ? article.image : `${siteUrl}${article.image}`],
    mainEntityOfPage: `${siteUrl}/beauty-journal/${article.id}`,
    author: { "@type": "Organization", name: HAZEL_INFO.name },
    publisher: { "@type": "Organization", name: HAZEL_INFO.name },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <article>
        <header className="hazel-section pb-0">
          <div className="hazel-shell">
            <nav aria-label="Breadcrumb">
              <Link
                href="/beauty-journal"
                className="inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-white/65 transition hover:text-[color:var(--hazel-soft-gold)]"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
                Beauty Journal
              </Link>
            </nav>

            <div className="mt-8 max-w-3xl">
              <p className="hazel-kicker text-[color:var(--hazel-soft-gold)]">{article.category}</p>
              <h1 className="mt-4 text-[clamp(2.25rem,4.6vw,4rem)] leading-[0.98] tracking-[-0.03em] text-[color:var(--hazel-ivory)]">
                {article.title}
              </h1>
              <p className="mt-5 text-base text-white/72 md:text-lg">{article.summary}</p>
              <p className="mt-4 text-xs uppercase tracking-[0.18em] text-white/60">{article.readTime}</p>
            </div>

            <div className="relative mt-10 aspect-[16/8] overflow-hidden border border-white/10">
              <Image
                {...resolveHazelImageProps(article.image)}
                src={article.image}
                alt={article.title}
                fill
                priority
                sizes="(min-width: 1280px) 1200px, 100vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            </div>
          </div>
        </header>

        <section className="hazel-section">
          <div className="hazel-shell">
            <div className="mx-auto max-w-2xl space-y-6 text-base leading-relaxed text-white/76 md:text-lg">
              {article.content.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="mx-auto mt-12 flex max-w-2xl flex-wrap gap-4 border-t border-white/10 pt-8">
              <Link className="hazel-button-primary" href="/book-appointment">
                Book Appointment
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
              <a className="hazel-button-secondary border-white/20" href={HAZEL_INFO.whatsappUrl} target="_blank" rel="noreferrer">
                WhatsApp Hazel
              </a>
            </div>
          </div>
        </section>
      </article>

      {related.length > 0 ? (
        <section className="hazel-section pt-0" aria-labelledby="related-heading">
          <div className="hazel-shell">
            <p className="hazel-kicker text-[color:var(--hazel-soft-gold)]">Keep reading</p>
            <h2 id="related-heading" className="mt-4 text-3xl leading-tight md:text-4xl">
              More from the journal
            </h2>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {related.map((entry) => (
                <Link
                  key={entry.id}
                  href={`/beauty-journal/${entry.id}`}
                  className="group border border-white/10 bg-[color:var(--hazel-charcoal)] p-6 transition hover:border-[color:var(--hazel-gold)]"
                >
                  <p className="hazel-meta text-[color:var(--hazel-soft-gold)]">{entry.category}</p>
                  <h3 className="mt-3 text-2xl leading-tight text-[color:var(--hazel-ivory)]">{entry.title}</h3>
                  <p className="mt-3 text-sm text-white/66">{entry.summary}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[color:var(--hazel-soft-gold)]">
                    Read article
                    <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5" strokeWidth={1.5} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
