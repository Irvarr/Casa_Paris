import { faqJsonLd, JsonLd } from "@/lib/seo/json-ld";

export function FaqList({
  title,
  faqs,
}: {
  title: string;
  faqs: { q: string; a: string }[];
}) {
  if (faqs.length === 0) return null;
  return (
    <section>
      <h2 className="text-3xl">{title}</h2>
      <dl className="mt-6 divide-y divide-brand-border border-y border-brand-border">
        {faqs.map((faq) => (
          <div key={faq.q} className="py-5">
            <dt className="text-lg font-semibold">{faq.q}</dt>
            <dd className="mt-1.5 text-brand-text-light">{faq.a}</dd>
          </div>
        ))}
      </dl>
      <JsonLd data={faqJsonLd(faqs)} />
    </section>
  );
}
