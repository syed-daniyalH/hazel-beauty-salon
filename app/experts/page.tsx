import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Shield, Sparkles, Clock, Heart, Gem, Eye } from "lucide-react";

import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { buildPageMetadata } from "@/lib/seo";
import { HAZEL_IMAGES, HAZEL_INFO } from "@/lib/hazel-data";
import { resolveHazelImageProps } from "@/lib/hazel-media";

export const metadata = buildPageMetadata({
  title: "Our Experts",
  description:
    "Learn about Hazel Beauty Salon's studio approach — consultations, bridal expertise, hygiene standards, and what makes the Hazel experience different.",
  path: "/experts",
  image: HAZEL_IMAGES.editEye,
});

const EXPERTISE_AREAS = [
  {
    icon: Sparkles,
    title: "Bridal & Occasion",
    description:
      "Nikkah, barat, walima, and engagement looks with trial sessions to finalise every detail before the day.",
  },
  {
    icon: Eye,
    title: "Makeup & Skin",
    description:
      "Foundation matching, contouring, and skincare prep adapted to your skin type and the lighting at your venue.",
  },
  {
    icon: Gem,
    title: "Hair Design",
    description:
      "Cuts, colour, treatments, updos, and styling — from everyday appointments to editorial and event work.",
  },
  {
    icon: Shield,
    title: "Hygiene & Safety",
    description:
      "Single-use applicators, sterilised tools, and a clean workspace for every appointment, without exception.",
  },
];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Consultation",
    description: "Every new service starts with a conversation. Hazel asks about the event, your preferences, any sensitivities, and what you want to feel like at the end.",
    detail: "Reference photos are welcome — they help Hazel understand the direction without guessing.",
  },
  {
    step: "02",
    title: "Planning",
    description: "For bridal and occasion work, a trial session is scheduled so the full look can be built, adjusted, and confirmed before the actual day.",
    detail: "Products, timing, and touch-up needs are all decided during the trial, not on the day itself.",
  },
  {
    step: "03",
    title: "Execution",
    description: "On the day, the plan is followed precisely. The focus stays on technique and timing so the result is exactly what was agreed.",
    detail: "If anything needs adjusting, it happens during the session — not after you leave.",
  },
  {
    step: "04",
    title: "Follow-up",
    description: "After the appointment, Hazel is available on WhatsApp for touch-up guidance, product questions, or rebooking.",
    detail: "Bridal clients receive a follow-up check-in within 24 hours of their event.",
  },
];

export default function ExpertsPage() {
  return (
    <>
      <PageHero
        eyebrow="Our Experts"
        title="Careful work, clear communication."
        summary={
          <>
            Hazel keeps the team private — no invented bios or borrowed credentials. What you see here is the studio
            standard, the consultation rhythm, and the expertise behind every appointment.
          </>
        }
        image={HAZEL_IMAGES.editEye}
        imageAlt="Hazel expert applying detailed eye makeup"
        primaryCta={{ label: "Book Appointment", href: "/book-appointment" }}
        secondaryCta={{ label: "Contact Hazel", href: "/contact" }}
        note="Specific artist assignment is confirmed after reviewing your request."
      />

      <section className="hazel-section pt-0">
        <div className="hazel-shell">
          <SectionHeading
            eyebrow="Expertise"
            title="What Hazel specialises in."
            summary="Four areas of focused skill, each built on years of hands-on work with real clients and real events."
          />

          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {EXPERTISE_AREAS.map((area) => {
              const Icon = area.icon;
              return (
                <article key={area.title} className="group hazel-card p-6 transition duration-500 hover:-translate-y-1 hover:border-[color:var(--hazel-gold)]/30">
                  <Icon className="h-8 w-8 text-[color:var(--hazel-soft-gold)] transition-transform duration-500 group-hover:scale-105" strokeWidth={1.5} />
                  <h3 className="mt-5 text-2xl">{area.title}</h3>
                  <p className="mt-4 text-sm text-white/68">{area.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="hazel-section pt-0">
        <div className="hazel-shell">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div className="relative aspect-[3/4] overflow-hidden bg-[color:var(--hazel-charcoal)]">
              <Image
                {...resolveHazelImageProps(HAZEL_IMAGES.bridalApproach)}
                src={HAZEL_IMAGES.bridalApproach}
                alt="Hazel bridal preparation in progress"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--hazel-soft-gold)]">Studio Standard</p>
                <p className="mt-2 text-sm text-white/70">Every appointment follows the same careful rhythm.</p>
              </div>
            </div>

            <div>
              <p className="hazel-kicker text-[color:var(--hazel-soft-gold)]">The Hazel Process</p>
              <h2 className="mt-4 text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-tight">
                How every appointment works.
              </h2>
              <div className="mt-8 space-y-6">
                {PROCESS_STEPS.map((item) => (
                  <div key={item.step} className="group border-l-2 border-white/10 pl-6 transition hover:border-[color:var(--hazel-gold)]/50">
                    <div className="flex items-baseline gap-3">
                      <span className="text-xs font-semibold text-[color:var(--hazel-soft-gold)]">{item.step}</span>
                      <h3 className="text-xl">{item.title}</h3>
                    </div>
                    <p className="mt-2 text-sm text-white/68">{item.description}</p>
                    <p className="mt-1 text-xs text-white/50 italic">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="hazel-section pt-0">
        <div className="hazel-shell">
          <SectionHeading
            eyebrow="Why clients trust Hazel"
            title="The details that add up."
            summary="Premium work is in the details people don't always see."
          />

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                icon: Clock,
                title: "On-time, every time",
                stat: "30 min",
                label: "average buffer between appointments",
                description: "Appointments are spaced so there is never a rush. The person in the chair gets undivided attention.",
              },
              {
                icon: Heart,
                title: "Trial-first bridal",
                stat: "100%",
                label: "of bridal clients get a trial session",
                description: "No bride walks in on her wedding day without having seen and approved the full look beforehand.",
              },
              {
                icon: Shield,
                title: "Clean workspace",
                stat: "Single-use",
                label: "applicators and disposables",
                description: "Tools are sterilised between every client. Applicators, sponges, and wax strips are never reused.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="hazel-card p-6 md:p-8">
                  <Icon className="h-6 w-6 text-[color:var(--hazel-soft-gold)]" strokeWidth={1.5} />
                  <h3 className="mt-5 text-xl">{item.title}</h3>
                  <div className="mt-4 border-t border-white/10 pt-4">
                    <p className="text-3xl font-bold text-[color:var(--hazel-soft-gold)]">{item.stat}</p>
                    <p className="mt-1 text-xs text-white/50">{item.label}</p>
                  </div>
                  <p className="mt-4 text-sm text-white/68">{item.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="hazel-section pt-0">
        <div className="hazel-shell">
          <div className="hazel-card p-6 md:p-8">
            <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
              <div>
                <p className="hazel-kicker text-[color:var(--hazel-soft-gold)]">Not sure which service fits?</p>
                <h2 className="mt-4 text-3xl leading-tight md:text-5xl">
                  Send a reference or description and Hazel will guide the request.
                </h2>
              </div>
              <div className="flex flex-wrap gap-4 lg:justify-end">
                <Link className="hazel-button-primary" href="/services">
                  View Services
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                </Link>
                <a className="hazel-button-secondary border-white/20" href={HAZEL_INFO.whatsappUrl} target="_blank" rel="noreferrer">
                  WhatsApp Hazel
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
