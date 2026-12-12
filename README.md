<p align="center"><img src="public/icon.svg" alt="Minerva" width="96" /></p>

# Minerva

A simple, clean book tracker. Three shelves (**Want to read**, **Reading**, **Read**), star ratings, and one public page you can share. A quiet alternative to Goodreads.

Named for the Roman goddess of wisdom, whose symbol is the owl.

## Features

- Google sign-in and email magic link (Firebase Auth)
- Search Open Library, with Google Books as a fallback for covers and outages
- Move books between shelves in one tap; rate, add a note, edit dates
- Public profile at `/u/username` with Open Graph previews (or keep it private)
- Goodreads CSV import
- Optional AI suggestions from your Read shelf (Claude), limited to 5 a day, or bring your own key

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Firebase (Auth + Firestore) · Claude API · Vercel

## Setup

1. **Clone and install**
   ```bash
   git clone https://github.com/uxbysarath/Minerva.git
   cd Minerva
   npm install
   ```
2. **Create a Firebase project** at console.firebase.google.com.
   - **Authentication** → Sign-in method: enable **Google** and **Email link (passwordless)**. Under Settings → Authorized domains, add `localhost` and your production domain.
   - **Firestore Database**: create a database, then deploy `firestore.rules` (`firebase deploy --only firestore:rules`, or paste the file into the Rules tab). The rules deny all direct client access; the app reads and writes only through the server.
   - **Project settings → General**: add a Web app and copy its config into the `NEXT_PUBLIC_FIREBASE_*` variables.
   - **Project settings → Service accounts**: generate a private key and copy `client_email` and `private_key` into `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY`.
3. **Configure environment**
   ```bash
   cp .env.example .env.local
   ```
   | Variable | Notes |
   | --- | --- |
   | `NEXT_PUBLIC_FIREBASE_*` | Web app config (public) |
   | `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Server only. Service account credentials. |
   | `ANTHROPIC_API_KEY` | Server only. Powers suggestions (Claude Haiku 5.5) for users without their own key. |
   | `NEXT_PUBLIC_SITE_URL` | e.g. `https://minerva.presdinworks.in` |
4. **Run**
   ```bash
   npm run dev
   ```

## Deploy to Vercel

1. Import the GitHub repo in Vercel.
2. Add the environment variables above.
3. Deploy, then add your domain (e.g. `minerva.presdinworks.in`) and add it to Firebase Authentication's authorized domains.

## Notes

- Each shelf entry stores a snapshot of the book (title, authors, cover, ISBN…), so the app doesn't depend on external APIs after a book is added.
- Firestore collections: `profiles/{uid}`, `usernames/{username}` (enforces unique usernames), `shelfItems/{uid}_{book}` (one per user and book), `userSecrets/{uid}` and `suggestionUsage/{uid}_{date}`.
- Security: Firestore rules deny all client access. Every read and write goes through server code, which checks the signed-in user. A profile's shelves are served publicly only when it is marked public.
- Sessions are Firebase session cookies (`__session`, httpOnly, 14 days).
- A user's own Anthropic key lives in `userSecrets`, readable only by the server.
- Goodreads import runs in batches of 100 and uses the CSV's own data plus Open Library cover URLs by ISBN, so large libraries (500+) import without timeouts. Books already on your shelf are matched by ISBN, then title and author, and skipped.

## Screenshots

_Coming soon._

## License

[MIT](LICENSE)
