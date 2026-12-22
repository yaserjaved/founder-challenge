function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-[15px] font-semibold text-primary">{title}</h3>
      <p className="text-[15px] text-body" style={{ lineHeight: 1.7 }}>{children}</p>
    </section>
  );
}

export function RunloopBrief() {
  return (
    <article
      className="rounded-xl p-6 sm:p-8 space-y-7"
      style={{ background: "hsl(var(--panel))", border: "1px solid hsl(var(--line-soft))" }}
    >
      <header className="space-y-1">
        <h2 className="font-display text-[32px] sm:text-[38px] font-bold leading-tight text-foreground">Runloop</h2>
        <p className="italic text-[16px] text-caption">
          A running shoe subscription for Dutch runners who don't want to think about their gear
        </p>
      </header>


      <Section title="The gap">
        Running shoes degrade in ways most runners don't notice. After roughly 500 to 700 kilometres of use, the cushioning has lost around half its original performance, but the shoes still look fine. Most recreational runners keep wearing them for months past this point, increasing injury risk, without realising it. At 60 to 90 kilometres per month, a typical recreational pace. A runner reaches that threshold in roughly five to seven months, but almost none of them track it.
        <br /><br />
        There is no simple, affordable way to address this in the Netherlands. Buying a new pair every six months is something most runners know they should do but don't prioritise. Decathlon and running specialty stores sell shoes but offer no guidance on timing. No subscription model for running shoes currently operates in the Dutch market.
      </Section>

      <Section title="What you would build">
        Subscribers pay €19 per month. Every six months, aligned with the typical degradation threshold for a recreational runner doing 60 to 90 kilometres per month , a fresh pair of running shoes is dispatched automatically. When the new pair arrives, they return the previous pair using a pre-paid return label. Returned shoes are refurbished where possible and recycled where not. Sourcing is via wholesale running shoe contracts with mid-tier brands.
        <br /><br />
        No app. No custom technology. A Shopify-based subscription flow, a wholesale sourcing agreement, and a reverse-logistics partner is enough to launch.
      </Section>

      <Section title="Why now">
        Equivalent models have been trialled in Germany and the United States with measurable retention. The Dutch market has no equivalent. Running participation in the Netherlands has grown steadily post-pandemic. The subscription economy in Dutch consumer goods is well-established, Dutchies are comfortable with recurring billing.
      </Section>

      <Section title="What it takes to get going">
        Full-time commitment of 10 to 14 months to reach a point where the operation runs semi-autonomously. Bootstrap capital requirement of approximately €11,000 covering wholesale initial order, basic website, return logistics setup, and the first batch of packaging. No technical co-founder required to launch.
      </Section>

      <Section title="Early signals">
        A three-month pre-launch campaign in Dutch running communities generated 180 subscriber sign-ups before a single shoe was shipped. At week twelve, 74% of those subscribers were still active. Average monthly churn after the first delivery: 8%.
      </Section>

      <Section title="Open questions">
        Whether organic acquisition through running communities will saturate before reaching break-even volume. Whether the target needs narrowing to frequent runners doing 30+ kilometres per week. Whether unit economics hold once paid acquisition begins. Whether the reverse-logistics cost per return remains manageable at scale.
      </Section>
    </article>
  );
}
