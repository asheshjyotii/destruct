# Destruct

Destruct combines Brave web search with Gemini answers and source links. Signed-in users can explore news in Discover, ask follow-up questions in a thread, and revisit those threads in their Library.

Based on [Hrishubh Bhandari’s upstream project](https://github.com/Hrishubh/perplexity-ai-clone/tree/ca0dad53a6d495e811c4a5569640c9b26c97bb18). The upstream README declares an MIT license.

## Deploy on Vercel

1. Use the connected GitHub repository, the repository root, and the `main` production branch. The repository specifies the Next.js preset. If an output directory override exists from the previous static site, disable it. The public homepage can deploy before the integrations are configured.
2. Create a [Clerk](https://dashboard.clerk.com/) application and a production instance for the site’s domain, and copy its publishable key and secret key.
3. Create a [Supabase](https://supabase.com/dashboard) project. Run [supabase/schema.sql](supabase/schema.sql) in the SQL Editor of the new project. Copy the project URL and the server-only `service_role` key. If using an existing database, use a fresh project or review its schema before running the SQL.
4. Create keys in the [Brave Search dashboard](https://api-dashboard.search.brave.com/) and [Google AI Studio](https://aistudio.google.com/api-keys). Create an event key and copy the signing key for the production environment in the [Inngest dashboard](https://app.inngest.com/).
5. Add the values to the **Production** environment in Vercel under **Settings → Environment Variables**. Redeploy after saving them.

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk production publishable key |
| `CLERK_SECRET_KEY` | Clerk production secret key |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase server-only service role key |
| `BRAVE_API_KEY` | Brave Search subscription token |
| `GEMINI_API_KEY` | Google AI Studio API key |
| `INNGEST_EVENT_KEY` | Inngest production event key |
| `INNGEST_SIGNING_KEY` | Inngest production signing key |

6. Sync the deployed `/api/inngest` endpoint under **Apps → Sync New App** in Inngest. Sign into Destruct, run a search, wait for the answer, then open the thread from Library to verify the setup.

## Run locally

Use Node.js 24. Copy [.env.example](.env.example) to `.env.local` and use development credentials. Run the SQL schema against a development Supabase project.

```sh
npm ci
npm run dev
```

For a local Inngest Dev Server, add `INNGEST_DEV=1` to `.env.local` and run `npx inngest-cli@latest dev -u http://localhost:3000/api/inngest` in a second terminal.
