# FITTRACK

Local-first fitness tracking MVP built with Next.js App Router, TypeScript, Tailwind, Recharts, Zod, and Supabase-ready SQL migrations.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. The app starts in **Local mode** without environment variables. Records are saved to this browser's localStorage and do not sync or authenticate. Do not use local mode for sensitive records on a shared device.

## Supabase setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. Install the Supabase CLI and link the project.
4. Review and apply `supabase/migrations/202612050001_initial_schema.sql` with `supabase db push`.

Supabase browser and server clients are available in `utils/supabase/`, and the Next.js proxy refreshes sessions when credentials are configured. The FITTRACK UI still uses browser-local storage; sign-in and database persistence are not yet connected. Never put the service-role key in a `NEXT_PUBLIC_` variable or client component.

## Commands

```bash
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

See `docs/` for product scope, architecture, database schema, security, testing, integration plan, and implementation status.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
