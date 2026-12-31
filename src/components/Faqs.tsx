type Faq = { q: string; a: string };

/** Pass `idPrefix` where other sites link straight to a question. */
export function Faqs({ items, idPrefix }: { items: readonly Faq[]; idPrefix?: string }) {
  return (
    <div className="grid gap-3">
      {items.map((faq, i) => (
        <details
          key={faq.q}
          id={idPrefix && `${idPrefix}-${i + 1}`}
          className="qa"
        >
          <summary>{faq.q}</summary>
          <p>{faq.a}</p>
        </details>
      ))}
    </div>
  );
}
