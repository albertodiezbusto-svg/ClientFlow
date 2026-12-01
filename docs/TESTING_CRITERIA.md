# Testing acceptance criteria — contract for Develop

| ID | Criterion | How to check |
|---|---|---|
| T01 | Next.js App Router and typed source | Read app files, `npm run typecheck` |
| T02 | CRUD persists in Supabase | Create, reload, advance status, reload, delete, reload |
| T03 | Only owner can access deal rows | Log in anonymously in two browser sessions and inspect RLS |
| T04 | Title/client/budget validation | Empty, too short, negative, over cap, NaN |
| T05 | Dashboard metrics are consistent | `npm test`; manual cards after changes |
| T06 | Search and status filters work | Unit tests; manual filter combinations |
| T07 | Errors/loading/success feedback | Simulate Supabase/network errors |
| T08 | Responsive and accessible | Mobile viewport, labels, keyboard, dialogs |
| T09 | No secret in GitHub | Inspect Git history, `.gitignore`, `.env.example` |
| T10 | Production app publicly accessible | Incognito URL, no Vercel auth; production domain |
| T11 | Correct agent execution | Actual Testing→Develop→Testing cycle logged; return to Develop only if Testing reports defects |
| T12 | Typecheck, tests, build pass | Run `npm run check` and include actual outputs |

A **BLOCKED** status is required for checks that need accounts or a browser not available to the agent. Only the reviewer can mark a check PASS.
