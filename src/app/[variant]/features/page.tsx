import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Phone } from "lucide-react";
import { PageBand } from "@/components/site/ui";
import { getOffers, getVariant } from "@/lib/variants";

type Props = { params: Promise<{ variant: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { variant: slug } = await params;
  const variant = await getVariant(slug);
  return { title: variant ? "What is in it" : "Not found" };
}

/**
 * Every feature, and whether it costs extra.
 *
 * ---------------------------------------------------------------------------
 * **The price is on the page.** Software that makes somebody book a call to
 * find out what it costs is software they close the tab on — and "contact us
 * for pricing" is the sentence that says they are about to be sold to. Where
 * something genuinely depends on the size of the team, it says that instead of
 * a number that changes later.
 *
 * ---------------------------------------------------------------------------
 * **Ruled, not carded.** A buyer is comparing this against an invoice they
 * already pay, so it is set as a matrix and read down the right-hand column —
 * which is exactly what a grid of bordered feature boxes prevents.
 */
export default async function CoursesPage({ params }: Props) {
  const { variant: slug } = await params;
  const variant = await getVariant(slug);
  if (!variant) notFound();

  const rows = await getOffers(variant.id);
  /* This page's own title and opening line, from the business. */
  const page = variant.copy.pages.catalogue;
  const base = `/${variant.slug}`;
  const book = variant.features.bookingLabel ?? "Start a free trial";
  const phone = variant.contact.phone;
  const dial = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : null;

  const facts = [
    rows.length > 0 ? { label: "Features", value: String(rows.length) } : null,
    rows.length > 0 ? { label: "At no extra cost", value: String(rows.filter((row) => /^included$/i.test(row.price_label?.trim() ?? "")).length) } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <>
      <PageBand
        eyebrow={variant.industryLabel}
        heading={page.heading}
        intro={page.intro}
        facts={facts}
      >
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
      </PageBand>

      <div className="container-page py-14 md:py-20">
        {rows.length === 0 ? (
          <p className="rounded-[var(--radius-card)] border border-dashed border-border p-10 text-center text-muted">
            Nothing listed yet.
          </p>
        ) : (
          <ul className="space-y-5">
            {rows.map((row, index) => (
              <li
                key={row.id}
                data-reveal="lift"
                className="tile spot p-7"
                style={{ "--i": index % 2 } as React.CSSProperties}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-border pb-4">
                  <div>
                    <h2 className="font-display text-xl font-semibold">{row.name}</h2>
                    {row.meta_label && (
                      <p className="mt-1 text-xs uppercase tracking-[0.14em] text-muted">
                        {row.meta_label}
                      </p>
                    )}
                  </div>

                  <p className="font-display price text-2xl font-semibold text-accent">
                    {row.price_label ?? "On request"}
                  </p>
                </div>

                {row.summary && (
                  <p className="mt-4 text-sm font-medium text-muted">{row.summary}</p>
                )}

                {row.description && (
                  <p className="measure mt-3 text-sm leading-relaxed text-muted">
                    {row.description}
                  </p>
                )}

                <div className="mt-6 flex justify-end border-t border-border pt-4 text-sm">
                  <Link
                    href={`${base}/book?offer=${row.slug}`}
                    className="group inline-flex items-center gap-1.5 font-semibold text-accent hover:underline"
                  >
                    Ask about this
                    <ArrowRight className="arrow size-4" aria-hidden />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
