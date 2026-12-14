-- Content, not schema: the seed leaves a filled database alone. Each row changes only if it still
-- holds what the profile put there, so that edits made in the panel survive.
UPDATE "employers" SET "note" = '{"en": "React, Next.js and TypeScript, Node.js, decoupled CMS (Drupal, JSON:API), modular architectures and shared packages, unit and end-to-end testing, performance and production support.", "es": "React, Next.js y TypeScript, Node.js, CMS desacoplado (Drupal, JSON:API), arquitecturas modulares y paquetes compartidos, tests unitarios y end-to-end, rendimiento y soporte en producción."}'::jsonb, "note_source_ref" = 'hiberus-note'
WHERE "id" = 'hiberus' AND "note" IS NULL;
--> statement-breakpoint
UPDATE "employers" SET "note" = '{"en": "Started as a vocational training intern and was hired as a developer. React, TypeScript and MobX on the frontend, with the ASP.NET Core backend running locally in Docker.", "es": "Empecé como becario en prácticas de FP y me contrataron como desarrollador. React, TypeScript y MobX en el frontend, con el backend ASP.NET Core en local sobre Docker."}'::jsonb, "note_source_ref" = 'plainconcepts-note'
WHERE "id" = 'plainconcepts' AND "note" IS NULL;
--> statement-breakpoint
UPDATE "employers" SET "note" = '{"en": "PWAs and microfrontends, Redux / Context API, the start of a design system with Storybook, unit testing with Jest and React Testing Library, SOLID principles, Scrum.", "es": "PWAs y microfrontends, Redux / Context API, el arranque de un design system con Storybook, tests unitarios con Jest y React Testing Library, principios SOLID, Scrum."}'::jsonb
WHERE "id" = 'sade' AND "note" = '{"en": "Across projects: PWAs and microfrontends, Redux / Context API, the start of a design system with Storybook, unit testing with Jest and React Testing Library, SOLID principles, Scrum.", "es": "En varios proyectos: PWAs y microfrontends, Redux / Context API, el arranque de un design system con Storybook, tests unitarios con Jest y React Testing Library, principios SOLID, Scrum."}'::jsonb;
--> statement-breakpoint
UPDATE "projects" SET "role" = '{"en": "Software Development Engineer", "es": "Software Development Engineer"}'::jsonb
WHERE "slug" = 'annefrank' AND "role" IS NULL;
