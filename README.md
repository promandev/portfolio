# Portfolio

A bilingual (Spanish and English) portfolio with its own content panel, built as a sample of how I
work: the code is part of what it shows.

## What is in it

- Public pages prerendered from the database, refreshed when the content is edited.
- A panel behind a password and an authenticator code, to edit the content and read the messages.
- Contact details that are in no page or script: the server hands them out on request, with limits.
- A CV in the language of the page, kept encrypted in the repository and handed out the same way.
- A query terminal that answers about the profile in the browser, with no AI model.
- A 3D backdrop that is loaded only where it runs well, and never carries information.

## Stack

Next.js 16 (Cache Components), React 19, TypeScript, Tailwind 4, next-intl, Drizzle on Postgres,
Better Auth, Upstash rate limiting, three.js with React Three Fiber, Storybook, Vitest and
Playwright, in a pnpm and Turborepo workspace.

## Run it

It needs pnpm 12, which downloads the Node version the project uses, and Docker for Postgres and
Redis.

```sh
pnpm install
pnpm services
pnpm db:migrate
pnpm db:seed
pnpm dev
```

The site is at <http://localhost:3000>. The services use the throwaway settings in
`docker/local.env`. To see the contact details work, copy `.env.example` to `.env.local` and fill
`CONTACT_EMAIL` and `CONTACT_PHONE`.

The whole site in a container, at <http://localhost:3200>, once the database is filled:

```sh
docker compose --profile app up --build
```

### The panel

Set `ADMIN_EMAIL` and `BETTER_AUTH_SECRET` (32 characters or more) in `.env.local`, then create
the only account from the terminal:

```sh
pnpm admin:bootstrap
```

It asks for a password, gives the key for an authenticator app and prints backup codes once. The
panel is at `/es/bridge-access`.

## Check it

| Command                               | What it covers                                         |
| ------------------------------------- | ------------------------------------------------------ |
| `pnpm lint` and `pnpm typecheck`      | Types, accessibility rules and no hardcoded text       |
| `pnpm test`                           | Unit and database tests                                |
| `pnpm test:storybook`                 | Every story in a browser, with accessibility checks    |
| `pnpm build && pnpm test:e2e`         | The production build at four screen sizes              |
| `pnpm check:lighthouse`               | Performance, accessibility and SEO budgets             |
| `pnpm check:leak`                     | That the build holds no contact details                |
| `pnpm check:secrets`                  | Secrets in the history (needs gitleaks)                |
| `pnpm check:smoke https://<the site>` | That a published site answers and keeps its doors shut |

## Publish it

Everything fits in free plans: Vercel, Neon, Upstash and Resend. GitHub Actions publishes a preview
of every pull request and, after the checks pass on `main`, the production site. With no secrets
set, both steps do nothing.

1. Create the Vercel project with `apps/web` as its root directory.
2. Set in Vercel: `DATABASE_URL`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`,
   `IP_HASH_SECRET`, `CONTACT_EMAIL`, `CONTACT_PHONE`, `CV_KEY`, `BETTER_AUTH_SECRET`,
   `BETTER_AUTH_URL`, `ADMIN_EMAIL`, `NEXT_PUBLIC_SITE_URL` and, for message notifications,
   `RESEND_API_KEY`.
3. Set as GitHub secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`,
   `PRODUCTION_DATABASE_URL`, `PRODUCTION_DATABASE_URL_UNPOOLED`, `PREVIEW_DATABASE_URL`,
   `CONTACT_EMAIL` and `CONTACT_PHONE` (the last two are only used to search the build for them).
4. Set the GitHub variable `SITE_URL` to the address of the site, for the check after publishing.
5. Create the account of the panel once, running `pnpm admin:bootstrap` with `DATABASE_URL`,
   `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` and `ADMIN_EMAIL` set to the production values.

## More

- [Architecture and decisions](docs/architecture.md)
- [Design system](DESIGN.md)

## Rights

All rights reserved. The code is public to be read.
