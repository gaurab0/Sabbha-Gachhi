export function Quotes() {
  return (
    <section className="border-t border-border">
      <div className="column column--wide page-section">
        <figure className="m-0 grid items-center gap-5 md:min-h-[22rem] md:grid-cols-[auto_1fr] md:gap-8">
          <span
            aria-hidden="true"
            className="font-serif text-[5rem] leading-[0.7] text-secondary md:text-[6.5rem]">
            &ldquo;
          </span>
          <blockquote className="m-0 flex max-w-[54rem] flex-col gap-5 border-t border-border pt-5">
            <p className="m-0 text-balance text-[clamp(1.85rem,4vw,2.85rem)] italic leading-[1.3] text-text/90">
              We are not a dating service. We are a family record, opened
              carefully, for one purpose.
            </p>
            <footer className="font-sans text-eyebrow font-semibold uppercase tracking-[0.16em] text-text/70">
              — The Sabha Charter
            </footer>
          </blockquote>
        </figure>
      </div>
    </section>
  );
}
