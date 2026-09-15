import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarCheck, Check, ChevronDown, Clock, FileText, MapPin, Phone, ShieldCheck, Sparkles, Star, UserRound } from "lucide-react";
import { Hero } from "@/components/site/hero";
import { Spotlight } from "@/components/site/motion";
import { Chip, Monogram, SectionHead, Stat } from "@/components/site/ui";
import { clientEnv } from "@/lib/env";
import { businessJsonLd, faqJsonLd, peopleJsonLd, structuredData } from "@/lib/seo";
import {
  getPeople,
  getFaqs,
  getOffers,
  getTestimonials,
  getVariant,
} from "@/lib/variants";

/**
 * The icons a promise may be drawn with, by the key its row stores.
 *
 * Imported by name here, which is the reason `PROMISE_ICONS` in `lib/copy.ts`
 * is a fixed list rather than a text field: a bundler cannot include a
 * component named by a database row at request time. An unknown key never
 * reaches this map, because the reader has already replaced it.
 */
const ICONS = {
  person: UserRound,
  estimate: FileText,
  shield: ShieldCheck,
  calendar: CalendarCheck,
  phone: Phone,
  clock: Clock,
  pin: MapPin,
  spark: Sparkles,
} as const;

type Props = { params: Promise<{ variant: string }> };

/**
 * The home page, which is the whole pitch in one scroll.
 *
 * ---------------------------------------------------------------------------
 * **What somebody opening a software company's website is trying to find out**,
 * in the order they try to find it out: what does it do, what does it cost a
 * month, can I try it free, does it work with what I already use, and who else
 * uses it. The first screen answers the first three, and the matrix under it
 * answers the fourth by listing what is in the price rather than describing it.
 *
 * This is a different order from every other demo in the estate, and it is why
 * this page is not one of them with the nouns changed. Nobody books a table
 * with software; they compare an invoice. So the price is stated in the first
 * screen with its unit attached, and the band under it is a **matrix**: what is
 * included, what is extra, and what the extra costs.
 *
 * ---------------------------------------------------------------------------
 * **The groups come from the rows.** "Core", "Add-on", "Reporting" are
 * `meta_label` values, not headings written here, so a business that invents a
 * new group gets a new band with nothing deployed — which is the whole claim
 * this estate makes about content.
 *
 * **Every name, number and price comes from the variant**, so the same file is
 * a sales CRM, a service desk and a property CRM. There are no screenshots, on
 * purpose: a screenshot of somebody else's data is the fastest way to make a
 * product look like a template, and it is the first thing that goes stale.
 */
export default async function VariantHome({ params }: Props) {
  const { variant: slug } = await params;
  const variant = await getVariant(slug);
  if (!variant) notFound();

  const [features, team, testimonials, faqs] = await Promise.all([
    getOffers(variant.id),
    getPeople(variant.id),
    getTestimonials(variant.id),
    getFaqs(variant.id),
  ]);

  /* Every heading, sentence and promise below comes from here. */
  const copy = variant.copy;
  const base = `/${variant.slug}`;
  const book = variant.features.bookingLabel ?? "Start a free trial";

  const { phone, hours } = variant.contact;
  const dial = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : null;

  /*
    The rows, in the groups they name themselves.

    A `Map` rather than an object so the order the office keeps them in is the
    order they appear — and so a group nobody has used yet simply does not
    exist, instead of appearing empty because it was written into this file.
  */
  const groups = new Map<string, typeof features>();
  for (const row of features) {
    const key = row.meta_label?.trim() || "Everything else";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(row);
  }

  /** What the product costs, as opposed to what an add-on costs. */
  const priced = features.find(
    (row) => row.price_label && !/^included$/i.test(row.price_label.trim()),
  );

  const included = features.filter((row) => /^included$/i.test(row.price_label?.trim() ?? ""));

  let chapter = 0;
  const matrixIndex = features.length > 0 ? (chapter += 1) : 0;
  const teamIndex = team.length > 0 ? (chapter += 1) : 0;
  const reviewsIndex = testimonials.length > 0 ? (chapter += 1) : 0;
  const questionsIndex = faqs.length > 0 ? (chapter += 1) : 0;

  /*
    What a search engine is told about this business.

    One script tag, one graph: the business, what it offers with prices, the
    questions it answers, and the people who work here — every field derived from a row, and
    two fields deliberately absent. `lib/seo.ts` says which and why. The page
    stays `noindex`, which is not a contradiction: this is what the real site
    inherits on the day one of these becomes it, and it is what a prospect's own
    SEO person is shown when they ask.
  */
  const site = clientEnv.NEXT_PUBLIC_SITE_URL ?? "";
  const business = businessJsonLd(variant, features, site);

  const jsonLd = structuredData([
    business,
    faqJsonLd(faqs),
    peopleJsonLd(team, String(business["@id"])),
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      {/* ============================================================ hero == */}
      <Hero
        image={variant.hero.image}
        imageAlt={variant.hero.imageAlt}
        video={variant.hero.video}
        overlay={copy.hero.overlay}
        align={copy.hero.align}
      >
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <p className="micro enter" style={{ "--enter": 0 } as React.CSSProperties}>
              {variant.industryLabel}
            </p>

            <span className="mask-rise mt-5 block">
              <h1
                className="font-display display-hero font-semibold"
                style={{ "--enter": 1 } as React.CSSProperties}
              >
                {variant.tagline ?? variant.businessName}
              </h1>
            </span>

            {variant.description && (
              <p
                className="measure enter mt-6 text-lg leading-relaxed text-muted"
                style={{ "--enter": 2 } as React.CSSProperties}
              >
                {variant.description}
              </p>
            )}

            {/* Two actions, and the second is the list of what is in it.
                Nobody starts a trial of software they cannot see the shape of. */}
            <div
              className="enter mt-9 flex flex-wrap gap-3"
              style={{ "--enter": 3 } as React.CSSProperties}
            >
              <Link href={`${base}/book`} className="btn group">
                {book}
                <ArrowRight className="arrow size-4" aria-hidden />
              </Link>

              <Link href={`${base}/features`} className="btn-ghost group">
                What is in it
                <ArrowRight className="arrow size-4" aria-hidden />
              </Link>
            </div>

            <dl
              className="enter mt-10 flex flex-wrap gap-x-10 gap-y-5 border-t border-border pt-7"
              style={{ "--enter": 4 } as React.CSSProperties}
            >
              {features.length > 0 && <Stat label="In the product" value={features.length} />}
              {included.length > 0 && <Stat label="At no extra cost" value={included.length} />}
              {team.length > 0 && (
                <Stat
                  label="Who builds it"
                  value={team.length}
                  suffix={team.length === 1 ? " person" : " people"}
                />
              )}
            </dl>
          </div>

          {/*
            The price, with its unit, and what it already covers.

            A product page that hides the number behind "talk to sales" is a
            product page somebody closes. This is the number, the period it is
            charged for, and three of the things that are in it — read off the
            rows rather than written here.
          */}
          <aside
            className="tile enter overflow-hidden"
            style={{ "--enter": 2 } as React.CSSProperties}
          >
            <div className="border-b border-border p-6 md:p-7">
              <p className="micro" style={{ "--micro-rule": "1.5rem" } as React.CSSProperties}>
                What it costs
              </p>

              <p className="price-headline mt-3">
                <span className="font-display price text-4xl font-semibold">
                  {priced?.price_label ?? "Priced per user"}
                </span>
              </p>

              {priced && <p className="mt-2 text-sm text-muted">{priced.name}</p>}

              <p className="mt-3 text-sm leading-relaxed text-muted">
                No setup fee, and the trial does not ask for a card.
              </p>
            </div>

            {included.length > 0 && (
              <div className="border-b border-border p-6 md:p-7">
                <p className="micro" style={{ "--micro-rule": "1.5rem" } as React.CSSProperties}>
                  Already in the price
                </p>

                <ul className="mt-3 space-y-2 text-sm">
                  {included.slice(0, 4).map((row) => (
                    <li key={row.id} className="flex items-baseline gap-2.5">
                      <Check className="size-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden />
                      <span>
                        <span className="font-medium">{row.name}</span>
                        {row.summary && (
                          <span className="text-muted"> — {row.summary}</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(hours?.weekdays || phone) && (
              <div className="p-6 md:p-7">
                <p className="micro" style={{ "--micro-rule": "1.5rem" } as React.CSSProperties}>
                  <Clock className="size-3.5 text-accent" aria-hidden />
                  When support answers
                </p>

                {hours?.weekdays && (
                  <p className="mt-3 text-sm">
                    <span className="text-muted">Monday to Friday</span>{" "}
                    <span className="font-medium tabular-nums">{hours.weekdays}</span>
                  </p>
                )}

                {phone && (
                  <a
                    href={dial ?? undefined}
                    className="group mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
                  >
                    {phone}
                    <ArrowRight className="arrow size-3.5" aria-hidden />
                  </a>
                )}
              </div>
            )}
          </aside>
        </div>
      </Hero>

      {/* ===================================================== reassurance == */}
      {/* Absent entirely when a business has taken every promise off, rather
          than a tinted band with nothing in it. */}
      {copy.promises.length > 0 && (
        <section className="border-b border-border bg-surface-2">
          <ul className="container-page grid gap-x-8 gap-y-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
            {copy.promises.map((promise, index) => {
              const Icon = ICONS[promise.icon as keyof typeof ICONS] ?? UserRound;

              return (
                <li
                  key={promise.title}
                  /*
                    Part of the load sequence rather than a scroll reveal: on a
                    tall screen this strip is already on the first screen, and a
                    band that is visible but faded because nobody has scrolled
                    reads as a page that failed to finish loading.
                  */
                  className="enter flex gap-3.5 lg:border-l lg:border-border lg:pl-5 lg:first:border-0 lg:first:pl-0"
                  style={{ "--enter": 5 + index } as React.CSSProperties}
                >
                  <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent ring-1 ring-inset ring-[color-mix(in_oklab,var(--accent)_22%,transparent)]">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{promise.title}</span>
                    {promise.note && (
                      <span className="mt-0.5 block text-sm leading-relaxed text-muted">
                        {promise.note}
                      </span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}


      {/* ========================================================== matrix == */}
      {features.length > 0 && (
        <section className="band-open container-page py-18 md:py-24">
          <SectionHead
            index={matrixIndex}
            label="What is in it"
            heading={copy.catalogue.heading}
            intro={copy.catalogue.intro}
            action={{ href: `${base}/features`, label: "Every feature in detail" }}
          />

          <div className="mt-12 space-y-10" data-reveal="lift">
            {[...groups.entries()].map(([group, rows]) => (
              <div key={group}>
                <p className="matrix-group">{group}</p>

                <ul className="matrix">
                  {rows.map((row) => {
                    const isIncluded = /^included$/i.test(row.price_label?.trim() ?? "");

                    return (
                      <li key={row.id}>
                        <p className="font-display text-base font-semibold">{row.name}</p>

                        <p className="text-sm leading-relaxed text-muted">{row.summary}</p>

                        <p className="matrix-price" data-included={isIncluded ? "yes" : "no"}>
                          {isIncluded && <Check className="size-4" aria-hidden />}
                          {row.price_label ?? "On request"}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ============================================================ team == */}
      {team.length > 0 && (
        <section className="border-y border-border bg-surface">
          <div className="container-page py-18 md:py-24">
            <SectionHead
              index={teamIndex}
              label="Who builds it"
              heading={copy.people.heading}
              intro={copy.people.intro}
              action={{ href: `${base}/people`, label: "Everyone on the team" }}
            />

            <Spotlight as="ul" className="mt-12 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {team.map((person, index) => (
                <li
                  key={person.id}
                  data-reveal="lift"
                  className="tile spot underline-grow flex flex-col p-6"
                  style={{ "--i": index } as React.CSSProperties}
                >
                  <div className="flex items-center gap-3.5">
                    <Monogram name={person.full_name} />

                    <div className="min-w-0">
                      <p className="font-display truncate text-base font-semibold">
                        {person.full_name}
                      </p>
                      {person.role_label && (
                        <p className="truncate text-sm text-accent">{person.role_label}</p>
                      )}
                    </div>
                  </div>

                  {person.bio && (
                    <p className="mt-4 flex-1 text-sm leading-relaxed text-muted">{person.bio}</p>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                    {person.qualification && <Chip>{person.qualification}</Chip>}
                    {person.years_experience !== null && (
                      <span className="text-xs text-muted">
                        {person.years_experience} years building software
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </Spotlight>
          </div>
        </section>
      )}

      {/* ========================================================= reviews == */}
      {testimonials.length > 0 && (
        <section className="band-open container-page py-18 md:py-24">
          <SectionHead
            index={reviewsIndex}
            label="Reviews"
            heading={copy.reviews.heading}
            intro={copy.reviews.intro}
          />

          <ul className="mt-12 grid gap-4 md:grid-cols-3">
            {testimonials.slice(0, 6).map((testimonial, index) => (
              <li
                key={testimonial.id}
                data-reveal="lift"
                className="relative isolate flex flex-col rounded-[var(--radius-card)] border border-border bg-accent-soft p-6 pt-9"
                style={{ "--i": index } as React.CSSProperties}
              >
                <span className="quote-glyph font-display" aria-hidden>
                  &rdquo;
                </span>

                <blockquote className="relative flex-1 text-base leading-relaxed">
                  {testimonial.quote}
                </blockquote>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                  <p className="text-xs text-muted">{testimonial.role_label}</p>
                  {testimonial.rating && (
                    <p className="flex gap-0.5" aria-label={`${testimonial.rating} out of 5`}>
                      {Array.from({ length: testimonial.rating }).map((_, star) => (
                        <Star key={star} className="size-3.5 fill-accent text-accent" aria-hidden />
                      ))}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ======================================================= questions == */}
      {faqs.length > 0 && (
        <section className="border-t border-border bg-surface">
          <div className="container-page grid gap-12 py-18 md:grid-cols-[1fr_1.4fr] md:py-24">
            <SectionHead
              index={questionsIndex}
              label="Questions"
              heading={copy.questions.heading}
              intro={copy.questions.intro}
            />

            <div className="divide-y divide-border" data-reveal>
              {faqs.map((faq, index) => (
                <details key={faq.id} className="group py-4 first:pt-0" open={index === 0}>
                  <summary className="flex cursor-pointer list-none items-baseline gap-4 font-medium">
                    <span className="index-num text-xs">{String(index + 1).padStart(2, "0")}</span>
                    <span className="flex-1">{faq.question}</span>
                    <ChevronDown
                      className="size-4 shrink-0 self-center text-muted transition-transform group-open:rotate-180"
                      aria-hidden
                    />
                  </summary>
                  <p className="measure mt-3 pl-9 text-sm leading-relaxed text-muted">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================= cta == */}
      <section className="container-page py-18 md:py-24">
        <div
          data-reveal="lift"
          className="relative isolate overflow-hidden rounded-[var(--radius-card)] border border-border bg-accent-soft p-8 text-center md:p-14"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(28rem_18rem_at_50%_-10%,color-mix(in_oklab,var(--accent)_22%,transparent),transparent_70%)]"
          />

          {/* The booking button's own label is the right default here, and this page
              is the only place that knows it — which is why `readCopy()` leaves this
              heading empty rather than inventing one. */}
          <h2 className="font-display display-2 font-semibold">{copy.cta.heading || book}</h2>

          <p className="measure mx-auto mt-4 text-muted">
            Set it up on your own data. If it does not fit, nobody will ring you about it for six
            months afterwards.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={`${base}/book`} className="btn group">
              {book}
              <ArrowRight className="arrow size-4" aria-hidden />
            </Link>

            {dial && (
              <a href={dial} className="btn-ghost">
                <Phone className="size-4 text-accent" aria-hidden />
                {phone}
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="action-bar md:hidden">
        <div className="container-page flex gap-2 py-3">
          {dial && (
            <a href={dial} className="btn-ghost flex-1 px-4 py-3">
              <Phone className="size-4 text-accent" aria-hidden />
              Call
            </a>
          )}
          <Link href={`${base}/book`} className="btn flex-1 px-4 py-3">
            {book}
          </Link>
        </div>
      </div>
    </>
  );
}
