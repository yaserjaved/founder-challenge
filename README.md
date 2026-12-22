# The Founder Challenge

Live: [archetype-trail.lovable.app](https://archetype-trail.lovable.app)

![Landing, consent and first survey screen](docs/screens.png)

The web app behind my M.Sc. Entrepreneurship thesis (Universiteit van Amsterdam and Vrije Universiteit Amsterdam). It is an online experiment asking one question: does an AI-written market analysis change how founders judge a new venture?

162 Dutch founders and startup professionals took part. The thesis was graded 9/10.

## How it works

1. Consent, then a few background questions, including how often the participant uses AI.
2. Everyone reads the same short startup brief. Half also see an "AI analysis" of it. Which half you land in comes from a counter in the database (`get_and_increment_condition`), so the two groups stay the same size.
3. Participants rate uncertainty, confidence and how attractive the opportunity is, with an attention check in between.
4. At the end they get a "founder archetype" based on their answers.

Progress is saved in localStorage, so a refresh doesn't lose answers or switch groups.

## Stack

React, TypeScript, Vite, Tailwind and shadcn/ui, with Supabase for Postgres, row-level security and one edge function for the admin export.

## Run it

```bash
npm install
cp .env.example .env   # your Supabase URL and publishable key
npm run dev
```

The database schema is in `supabase/migrations`.

Built with Lovable, an AI app builder.
