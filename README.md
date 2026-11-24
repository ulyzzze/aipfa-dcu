# AIPFA · Group G · DCU

**AI Personal Finance Assistant — a group project at DCU.**

We developed AIPFA together as Group G to explore how a personal finance
application can turn transaction records into a clearer picture of everyday
spending. Our frontend brings together a financial dashboard, transaction
management, category budgets and a conversational assistant.

Our current implementation is an interactive prototype built around fictional
data. Financial calculations, CSV processing and the simulated assistant run in
the browser. Next.js serves the application; no backend API, database, bank
connection or external AI service is required.

## What we built

We created a shared workspace with six views, all using the same transaction data
and selected month:

| View | What users can do |
| --- | --- |
| Overview | Explore balances, income, expenses, savings, daily trends and spending by category. |
| Transactions | Search, filter, paginate, add, edit, delete and export transaction records. |
| Budgets | Set monthly category limits and monitor progress with alerts at 80% and 100%. |
| AI insights | Ask about spending, budgets, savings and monthly comparisons through a simulated assistant. |
| Import data | Preview and validate CSV statements, skip duplicates and import new records. |
| Settings | Edit the local demo profile, toggle insights, export all transactions and reset the workspace. |

We included **144 fictional transactions across six months**, from June to
November 2026, in euros. The workspace initially opens on November 2026. Each
sample month is complete and independent of the actual date.

## Technical stack

| Layer | Technologies | Role in our application |
| --- | --- | --- |
| Application framework | Next.js 16, React 19 | App Router pages, shared layout and interactive finance screens. |
| Language | TypeScript 5 | Typed transactions, category models, component props and shared state. |
| Styling | Tailwind CSS 4, CSS custom properties | Responsive layouts and centralised colour, typography and chart tokens. |
| UI components | shadcn/ui, Base UI (Nova), Lucide | Forms, dialogs, navigation, messaging primitives and icons. |
| Data visualisation | Bklit charts, D3, Motion, Number Flow | Balance curves, monthly comparisons, category breakdowns and animated budget indicators. |
| State and persistence | React Context, hooks, browser localStorage | Shared workspace state and persistence between visits in the same browser. |
| CSV processing | Papa Parse | Statement parsing, structured export and handling of quoted fields. |
| Validation and checks | Runtime type guards, TypeScript, Node.js test runner | Validation of imported and stored data, type checking and financial consistency tests. |
| Runtime and packaging | Node.js 24, Next.js standalone output, Docker | Local development and a containerised production server. |

## Application architecture

We organise the application into routing, presentation, shared state and domain
logic. The screens use a common provider, while financial calculations and CSV
processing live in separate library modules.

```mermaid
flowchart TD
    Routes["Next.js App Router"] --> Shell["Shared layout and navigation"]
    Shell --> Screens["Finance screens"]
    Screens --> UI["UI components and charts"]
    Screens --> Provider["DemoProvider: shared workspace state"]
    Provider --> Storage["Browser localStorage"]
    Storage --> Provider
    Screens --> Domain["demo-data.ts: validation and calculations"]
    Screens --> CSV["csv.ts: import and export"]
    Screens --> Chat["demo-chat.ts: deterministic replies"]
    CSV --> Domain
    Chat --> Domain
```

### Routing and presentation

We define the overview at `/` and the other views through the validated
`/[section]` route. Unknown sections return a 404. The root layout provides the
sidebar, workspace header, tooltips and shared state. `FinanceScreen` selects the
view and exposes the common month selector.

We keep reusable UI primitives in `src/components/ui/` and chart primitives in
`src/components/charts/`. Our finance-specific chart compositions live in
`finance-charts.tsx`, so screens can display domain data without configuring each
chart from scratch.

### Shared state and persistence

Our `DemoProvider` owns the transactions, monthly budget limits, demo profile
and selected month. Screens access this state through the `useDemo` hook.
Adding, editing or importing a transaction updates the shared records, and the
views derive their figures from those records.

On startup, we validate saved data before restoring it from the
`aipfa-demo-v1` localStorage key. Invalid saved data falls back to the original
dataset. If browser storage is unavailable, the application continues in memory
and displays a message. The selected month and chat history are temporary;
transactions, budgets and profile settings persist in the same browser.

### Financial model

We store monetary values as **integer cents**. Expenses are negative and income
is positive. Each transaction contains an ID, date, description, category and
amount. Budget limits are stored by month and expense category.

We calculate summaries directly from transaction records:

- **Income and expenses** are the positive and negative amounts for the selected month.
- **Net savings** are income minus expenses; the savings rate is relative to income.
- **Account balance** includes a fictional opening balance of €3,250 and all transactions through the selected month.
- **Daily balance charts** carry forward the previous balance and apply each day's transactions.
- **Budget progress** compares category spending with its limit for the selected month.

These calculations live in `src/lib/demo-data.ts` and are shared by the dashboard,
budgets and assistant. We validate dates, categories, safe integer amounts and
unique transaction IDs when accepting stored data.

### CSV data flow

We process uploaded files entirely in the browser. Before changing workspace
state, we parse the file, check its columns and validate every record. We detect
duplicates against existing transactions and within the file using the date,
normalised description, amount and category. Users preview the new records
before confirming the import.

Files are limited to **1 MB and 1,000 rows**. Required columns are
`date,description,amount,category`. Dates use `YYYY-MM-DD`; amounts use euros with
a decimal point. Positive amounts must use `Income`. Expense categories are
Housing, Groceries, Transport, Shopping, Leisure and Bills.

```csv
date,description,amount,category
2026-11-09,Weekend market,-28.50,Groceries
2026-11-11,Freelance illustration,125.00,Income
```

We use Papa Parse for quoted fields and descriptions containing commas. CSV
exports convert cents back to euros and escape fields that spreadsheet software
could interpret as formulas.

### Simulated assistant

Our assistant uses keyword matching and deterministic response templates in
`src/lib/demo-chat.ts`. It calculates its answers from the selected month's
records and budget limits, including comparisons with the previous month.
Follow-up prompts can reuse the previous question as context.

The chat interface supports suggestions, free-text questions, conversation
history, response cancellation and a new-chat action. Enter sends a message;
Shift+Enter adds a line. Conversations reset when the month changes or the user
leaves the view.

This implements the conversational experience of our prototype. It does not call
an LLM, connect to a bank or provide personalised financial advice.

## Interface and visualisation

We started from our [original Figma mockup](https://www.figma.com/design/vF4GAseAlfzfe4JD1H8Dqz/?node-id=2-187)
and developed the frontend using Helvetica, shadcn components and Bklit charts.
Our interface, source code and documentation are in English.

We use four chart families from the [Bklit registry](https://bklit.com/docs/components):
area, bar, pie and ring charts. Chart colours are centralised through the
`--chart-*` variables in `src/app/globals.css`, and animations respect
reduced-motion preferences. We use system Helvetica with Helvetica Neue and Arial
as fallbacks, and store the original Figma icons locally in `public/figma/`.

The sidebar collapses on desktop and opens as a panel on mobile. Cmd+B / Ctrl+B
toggles navigation. Shared UI components provide labelled form fields, dialog
titles, tooltips and status messages.

## Repository structure

```text
src/
├── app/                         # Routes, shared layout and global styles
│   ├── page.tsx                 # Overview route
│   └── [section]/page.tsx        # Validated finance section routes
├── components/
│   ├── demo-provider.tsx        # Shared state and browser persistence
│   ├── finance-screen.tsx       # View selection and common page controls
│   ├── finance-charts.tsx       # Finance-specific chart compositions
│   ├── overview.tsx             # Dashboard view
│   ├── transactions.tsx         # Transaction management
│   ├── budgets.tsx              # Monthly category limits
│   ├── insights.tsx             # Assistant conversation interface
│   ├── import-data.tsx          # CSV preview and import
│   ├── settings.tsx             # Profile and demo preferences
│   ├── charts/                  # Bklit chart primitives
│   └── ui/                      # Reusable UI primitives
├── hooks/                       # Shared React hooks
└── lib/
    ├── demo-data.ts             # Models, sample data, validation and calculations
    ├── demo-chat.ts             # Deterministic assistant replies
    └── csv.ts                   # CSV parsing, validation, deduplication and export

tests/demo-data.test.mjs         # Financial model consistency tests
PDF/                            # Earlier assignment specifications
Project Part 3.pdf              # Part 3 assignment specification
```

## Validation and current scope

Our existing tests cover the sample dataset, unique IDs, monthly totals,
category reconciliation, daily balances, transaction changes, invalid stored
data and empty periods. TypeScript checks the application types separately.

Our current scope is a single-browser demo: there is no authentication,
cross-device synchronisation or server-side transaction storage. The demo
profile is a local identity, and resetting the workspace restores the original
sample records, budgets and profile.

## Running locally

Use **Node.js 24**.

```sh
npm install
npm run dev
```

Open http://localhost:3000. We use these commands for verification and production:

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Check TypeScript types. |
| `npm test` | Run the financial model tests. |
| `npm run build` | Create the production build. |
| `npm start` | Serve the production build. |

If Homebrew Node 25 fails with a `simdjson` error, select Node 24 before running
these commands:

```sh
export PATH="/opt/homebrew/opt/node@24/bin:$PATH"
```

## Deployment

We provide a Dockerfile for the Next.js standalone server. Deployment details
are included below for running the prototype on Dokploy or locally with Docker.

<details>
<summary>Docker and Dokploy instructions</summary>

Our application requires **one Application service**, for example `aipfa-dcu`,
inside a Dokploy project. It does not require a database, Redis, an AI service
or a persistent volume. We store demo data in each visitor's browser
(`localStorage`), so records are not shared between users or devices.

1. Push the deployment files to the Git repository, then connect the repository
   and the desired branch as the Application service source.
2. Select the **Dockerfile** build type with these settings:

   | Setting | Value |
   | --- | --- |
   | Build Path (repository root) | `/` |
   | Dockerfile | `Dockerfile` |
   | Docker Context Path | `.` |
   | Build Stage | Leave empty (final `runner` stage) |

3. No additional environment variables are required. Our image already sets
   `NODE_ENV=production`, `HOSTNAME=0.0.0.0`, `PORT=3000` and
   `NEXT_TELEMETRY_DISABLED=1`. Keep port `3000`.
4. Under **Domains**, add the domain with **Path** `/` and **Container Port**
   `3000`. Enable HTTPS with Let's Encrypt for a custom domain whose DNS points
   to the server. The proxy communicates with the container over HTTP.
   No host port needs to be published under **Advanced → Ports**.
5. Select **Deploy**, then check `/`, `/transactions` and `/settings`.

Our Dockerfile builds Next.js in `standalone` mode, copies the static assets,
runs the server as a non-root user and checks service health at `/`.
The startup command is already included: `node server.js`.

To reproduce the deployment locally with Docker running:

```sh
docker build -t aipfa-dcu .
docker run --rm -p 3000:3000 --name aipfa-dcu aipfa-dcu
```

Deployment references: [Dokploy application builds](https://docs.dokploy.com/docs/core/applications)
and [domain configuration](https://docs.dokploy.com/docs/core/domains).


</details>
