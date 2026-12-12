<p align="center"><img src="public/icon.svg" alt="Minerva" width="96" /></p>

# Minerva

A simple, clean book tracker. Three shelves (**Want to read**, **Reading**, **Read**), star ratings, and one public page you can share. A quiet alternative to Goodreads.

Named for the Roman goddess of wisdom, whose symbol is the owl.

## Features

- Google sign-in and email magic link (Supabase Auth)
- Search Open Library, with Google Books as a fallback for covers and outages
- Move books between shelves in one tap; rate, add a note, edit dates
- Public profile at `/u/username` with Open Graph previews (or keep it private)
- Goodreads CSV import
- Optional AI suggestions from your Read shelf (Claude), limited to 5 a day, or bring your own key

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Supabase (Auth + Postgres) · Claude API · Vercel

## Setup

1. **Clone and install**
   ```bash
   git clone https://github.com/uxbysarath/Minerva.git
   cd Minerva
   npm install
   ```
2. **Create a Supabase project**, then run `supabase/migrations/0001_init.sql` in the SQL editor (or `supabase db push`).
3. **Enable sign-in** under Authentication → Providers: turn on Google, and keep Email on. Under Authentication → URL Configuration add `http://localhost:3000/auth/callback` and your production URL's `/auth/callback` as redirect URLs.
4. **Configure environment**
   ```bash
   cp .env.example .env.local
   ```
   | Variable | Notes |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key |
   | `SUPABASE_SERVICE_ROLE_KEY` | Server only. Stores users' optional API keys. Never expose it. |
   | `ANTHROPIC_API_KEY` | Server only. Powers suggestions for users without their own key. |
   | `NEXT_PUBLIC_SITE_URL` | e.g. `https://books.presdinworks.in` |
5. **Run**
   ```bash
   npm run dev
   ```

## Deploy to Vercel

1. Import the GitHub repo in Vercel.
2. Add the environment variables above.
3. Deploy, then add your domain (e.g. `books.presdinworks.in`) and put it in Supabase's redirect URLs.

## Notes

- Books are saved as snapshots in your own database, so the app doesn't depend on external APIs after a book is added.
- Row Level Security keeps shelves private to their owner; shelves are readable by anyone only when the profile is public.
- A user's own Anthropic key lives in a table with RLS enabled and no policies, so only server code (service role) can read it.
- Goodreads import runs in batches of 100 and uses the CSV's own data plus Open Library cover URLs by ISBN, so large libraries (500+) import without timeouts.

## Screenshots

_Coming soon._

## License

[MIT](LICENSE)
