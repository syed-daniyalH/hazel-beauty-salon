import { HAZEL_INFO } from "@/lib/hazel-data";

type PricedItem = { name: string; summary: string; priceLabel: string };

/** Parses labels like "PKR 2,500" or "From PKR 2,500". Returns null for "Ask Hazel" and other quote-only labels. */
function parsePrice(label: string): { price: number; minimum: boolean } | null {
  const match = label.match(/PKR\s*([\d,]+)/i);
  if (!match) {
    return null;
  }
  return { price: Number(match[1].replace(/,/g, "")), minimum: /^from\b/i.test(label.trim()) };
}

export function ServiceCatalogJsonLd({ name, items }: { name: string; items: PricedItem[] }) {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

  const schema = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name,
    itemListElement: items.map((item) => {
      const parsed = parsePrice(item.priceLabel);
      return {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: item.name,
          description: item.summary,
          provider: { "@type": "BeautySalon", name: HAZEL_INFO.name, url: siteUrl },
          areaServed: { "@type": "City", name: "Lahore" },
        },
        ...(parsed
          ? parsed.minimum
            ? {
                priceSpecification: {
                  "@type": "PriceSpecification",
                  minPrice: parsed.price,
                  priceCurrency: "PKR",
                },
              }
            : { price: parsed.price, priceCurrency: "PKR" }
          : {}),
      };
    }),
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}
