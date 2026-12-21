import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { HAZEL_INFO, HAZEL_NAV_LINKS } from "@/lib/hazel-data";

export default function NotFound() {
  const suggestions = HAZEL_NAV_LINKS.filter((link) => link.href !== "/");

  return (
    <section className="hazel-section min-h-[70vh]">
      <div className="hazel-shell flex min-h-[60vh] flex-col items-start justify-center">
        <p className="hazel-kicker text-[color:var(--hazel-soft-gold)]">404</p>
        <h1 className="mt-4 text-4xl leading-tight md:text-6xl">That page is not in the Hazel archive.</h1>
        <p className="mt-5 max-w-2xl text-sm text-white/70 md:text-base">
          The link may be old or mistyped. Pick up from one of the pages below, or head back to the home page.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link className="hazel-button-primary" href="/">
            Back Home
          </Link>
          <a className="hazel-button-secondary border-white/20" href={HAZEL_INFO.whatsappUrl} target="_blank" rel="noreferrer">
            Ask Hazel on WhatsApp
          </a>
        </div>

        <nav aria-label="Popular pages" className="mt-12 w-full border-t border-white/10 pt-8">
          <p className="hazel-kicker text-[color:var(--hazel-soft-gold)]">Popular pages</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="group flex h-full items-start justify-between gap-4 border border-white/10 px-4 py-4 transition hover:border-[color:var(--hazel-gold)]/40"
                >
                  <span>
                    <span className="block text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-white/88 group-hover:text-[color:var(--hazel-soft-gold)]">
                      {link.label}
                    </span>
                    <span className="mt-1 block text-xs text-white/60">{link.description}</span>
                  </span>
                  <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-white/50" strokeWidth={1.5} />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
