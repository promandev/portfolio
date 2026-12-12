# Architecture

## Workspace

| Package              | Holds                                                                |
| -------------------- | -------------------------------------------------------------------- |
| `apps/web`           | The Next.js app: pages, panel, route handlers and end to end tests   |
| `packages/shared-ui` | Components with their stories; the 3D has its own entry point        |
| `packages/i18n`      | Message catalogs, with a test that both languages have the same keys |
| `packages/db`        | Schema, migrations, seed and queries                                 |
| `packages/auth`      | The single admin account and its second factor                       |
| `packages/config`    | TypeScript, ESLint, Prettier and design tokens                       |

`shared-ui` does not know about Next or the database: links and texts come in as props. Lint rules
keep it that way.

## Content

`perfil-publico.json` is the source of the first fill: `pnpm db:seed` validates it and does nothing
if the database already has content, so a deployment never overwrites what was edited in the panel.

Reads are cached under one tag (`'use cache'` and `cacheTag`). Each change in the panel calls
`updateTag`, so public pages stay static and follow the database.

## Contact details

`CONTACT_EMAIL` and `CONTACT_PHONE` are only read by a server module. They reach a browser through
one route, `POST /api/contact/reveal`, which checks the origin, limits each visitor and caps the
total per day. They are in no page, script, prerendered data or structured data. Three checks keep
it so: a pre-commit hook, a scan of every build and an end to end test.

## The panel

- There is no sign-up. The account is created from a terminal.
- A session only exists after the second factor, lasts four hours and lives in a strict cookie.
- The proxy only looks for the cookie, to save a render. Every page and server action checks the
  session and the address of the admin.
- Server actions parse their arguments like any other input.

## The assistant

Each language has a static JSON index built from the published content. The browser fetches it the
first time the terminal opens and matches keywords against it. No model, no request per question,
and no contact details in the index.

## Accessibility

The target is WCAG 2.2 AA. Automated tests run axe (including target size) on every public page at
four screen sizes, walk them with the keyboard to find covered controls, and check reflow at 200%
and 400% zoom and with forced text spacing. A screen reader pass is manual:

- [ ] Home, a project blueprint and the privacy page with NVDA or VoiceOver.
- [ ] Sign in to the panel, edit one entry and read a message with the screen reader on.
- [ ] Open the terminal, ask two questions and close it.

## Performance budgets

`lighthouserc.cjs` holds them; CI runs them against the production build and keeps the reports.
The 3D scene (three.js) is loaded after the first paint, and not at all on phones or with reduced
motion.

## Delivery

- `ci.yml`: format, lint, types, tests, stories, build, leak scan, budgets, end to end tests,
  dependency audit, Docker image and secret scan of the whole history. CodeQL has its own file.
- `deploy.yml`: a preview of each pull request.
- `production.yml`: called by CI on `main` once everything passed. Migrations, build, leak scan,
  publish and a smoke check.

Migrations only go forward: add first, remove in a later release.

## Known limits

- The content security policy allows inline scripts: the pages are prerendered, so they cannot
  carry a nonce.
- The visitor limits trust the address header that Vercel sets. Behind another proxy, it has to
  set that header itself.
- The daily caps protect the free plans; somebody determined could use up the cap of a day.
- The assistant matches words: it does not understand negations or follow-up questions.
