import { Link } from "react-router-dom";

export default function Privacy() {
  return (
    <div className="min-h-screen bg-background py-12 px-5">
      <div className="max-w-[680px] mx-auto fade-in">
        <Link to="/" className="text-[14px] text-caption hover:text-foreground inline-block mb-8">
          ← Back
        </Link>

        <h1 className="font-display text-[36px] sm:text-4xl font-bold mb-2">Privacy Policy</h1>
        <p className="text-caption text-[15px] mb-10">Last updated: May 2026</p>

        <div className="space-y-8 text-body" style={{ lineHeight: 1.75 }}>
          <Section title="1. Who is running this study?">
            This study is conducted by Yaser Mohammed, MSc Entrepreneurship candidate at the University of Amsterdam and Vrije Universiteit Amsterdam, supervised by Drs. A. Ooijer, Amsterdam Business School. This research has received ethical clearance from the Economics and Business Ethics Committee (EBEC) of the University of Amsterdam.
          </Section>

          <Section title="2. What data does this study collect?">
            This study collects your survey responses, including your age range, professional background, entrepreneurial experience, attitudes toward AI tools, self-reported confidence ratings, and perceptions of the venture opportunity you evaluated. This study does not collect your name, email address, IP address, or any other information that could directly identify you. Your responses are stored anonymously from the moment of submission.
          </Section>

          <Section title="3. How is the data used?">
            Your anonymised responses are used solely for academic research purposes as part of a master's thesis at the University of Amsterdam. Aggregate and anonymised findings may be published in academic outputs including the thesis itself and any resulting journal publications. No individual-level data will ever be published or shared with third parties. Anonymised data will be archived at UvA Figshare for a minimum of 10 years in accordance with UvA research data retention policy.
          </Section>

          <Section title="4. Note on partial disclosure">
            This study uses partial disclosure, which is standard practice in experimental research: the full purpose of the study is explained in a debrief screen shown immediately after you complete the survey. Partial disclosure was approved as part of the ethical review process. Your responses are not affected by learning the full purpose after the fact.
          </Section>

          <Section title="5. Who has access to your data?">
            Only the researcher (Yaser Mohammed) and thesis supervisor (Drs. A. Ooijer) have access to the raw data. Data is stored securely on EU-region servers provided by Supabase, a GDPR-compliant cloud database provider. The database is protected by row-level security policies and is accessible only via a password-protected researcher interface. No data is shared with Supabase or any other third party for any purpose beyond secure storage.
          </Section>

          <Section title="6. Your rights">
            Under GDPR, you have the right to access, correct, or withdraw your data at any time during the collection period. You may withdraw your data by emailing yaser.mohammed@student.uva.nl and quoting the unique withdraw code shown to you at the end of the survey. Your data will then be permanently deleted. Please note that after the data collection period closes and the dataset has been fully anonymised, individual withdrawal is no longer possible as responses can no longer be individually identified. The legal basis for processing your data is your freely given informed consent, provided at the start of the survey.
          </Section>

          <Section title="7. Cookies and tracking">
            This site does not use cookies, analytics tracking, advertising pixels, or any third-party tracking scripts. No user behaviour is tracked beyond what is described in this policy.
          </Section>

          <Section title="8. Contact">
            For any questions about this study, your data, or your rights under GDPR: <a href="mailto:yaser.mohammed@student.uva.nl" className="underline text-primary">yaser.mohammed@student.uva.nl</a>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-semibold text-foreground text-[17px] mb-2">{title}</h2>
      <div className="text-[15px]">{children}</div>
    </section>
  );
}
