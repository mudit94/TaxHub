# TaxHub

TaxHub is a free-to-access, browser-based guide to exploring international tax systems. It brings tax terminology, country resources, estimates and practical planning tools together in one place.

**Live project:** [taxhub-cguu.netlify.app](https://taxhub-cguu.netlify.app/)

## Try it locally

Install [Node.js 24 LTS](https://nodejs.org/). No account or API key is required for the core app.

```sh
git clone https://github.com/mudit94/TaxHub.git
cd TaxHub
npm ci
npm run dev
```

Open [http://127.0.0.1:8766](http://127.0.0.1:8766). Stop the server with Ctrl+C.

- Explore countries and save favourites.
- Estimate income tax and compare scenarios for India, the United Kingdom, the United States and Australia.
- Browse filing checklists, tax deadlines, savings guidance and the glossary.
- Download selected deadlines as calendar events.
- Explore moving-abroad preparations, UK contractor guidance and accountant quote comparisons.
- Ask the TaxHub chatbot about content on the site.

### Optional AI generation

The chatbot works with local content retrieval by default. To enable generated answers, set `OPENAI_API_KEY` in the server environment and optionally set `OPENAI_MODEL`, then restart the server. Use a model available to your API account. Never place API keys in browser code or commit them.

To enable Open Exchange Rates in the salary comparator, add `OPEN_EXCHANGE_RATES_APP_ID` to the server or Netlify environment. The free USD-based plan is sufficient for cross-currency rates. TaxHub caches the rate table and falls back to Frankfurter when the provider is unavailable.

### Browser regression tests

Run `npx playwright install chromium`, `npm run build`, and `npm run test:e2e` to test the production build on desktop and mobile Chromium. The suite covers country guides, calculators, comparisons, planning tools, filing, deadlines and calendar downloads, saved data, advisor searches, multilingual content and the chatbot. GitHub Actions runs the same suite and uploads an HTML report with screenshots and traces for failures. The tests mock exchange-rate, translation and chatbot endpoints so no API credentials or network quota are required.

After each successful Netlify production build, the local `live-smoke` build plugin runs `npm run test:smoke` against the public site. It verifies the deployment ID before testing the published calculator, automatic exchange rates, real translation response and grounded chatbot generation. A failed check is reported in the Netlify deploy log even though the deployment has already been published. The separate **TaxHub live smoke checks** GitHub Actions workflow can also be run manually and retains the Playwright report for 14 days. The live suite makes one exchange-rate request and one AI request per translation and chatbot test, using synthetic public inputs and the existing server-side secrets.

For example, on PowerShell set the current session's environment using a secure secret entry mechanism before starting the server. The default configured model identifier is defined in `chat-api.mjs`.

With generation enabled, the chatbot sends the question and selected public TaxHub passages to the OpenAI API. Avoid including sensitive personal information in questions. Saved scenarios and quotes use browser local storage.

## Development and tests

```sh
npm run build
npm run typecheck
npm test
git diff --check
```

The tests use Node's built-in test runner, VM and mocked HTTP responses. The preview checks the Next.js server and generated browser runtime. They cover all four calculator models, payment estimates, calendar export, search relevance, storage validation, the chat API and the local preview. GitHub Actions runs syntax checks and tests on pushes, pull requests, weekly and on demand. No API credentials are necessary.

See [AGENTS.md](AGENTS.md) for contributor and Codex instructions, and [the review and test guide](docs/REVIEW.md) for manual checks and limitations.

## Architecture and deployment

- Next.js App Router, React and TypeScript provide the application shell in `app/`, including navigation, theme selection and the persistent chat layout.
- Existing JavaScript feature modules share country, calculator, filing, glossary and deadline data. `scripts/prepare-runtime.mjs` assembles them in dependency order for the browser during development and builds. Their hash links, storage keys and calculation logic stay compatible with existing sessions. Restart the development server after editing these scripts so the browser runtime is regenerated.
- `chat-content.js` indexes public site content. `chat.js` handles conversation and source navigation.
- `app/api/chat/route.ts` exposes the server-side chat endpoint using the existing shared generator and request handler. The Netlify function retains its existing rate-limit configuration.

For a production preview, run `npm run build` followed by `npm start`. The `node server.mjs` command also starts a local development preview for compatibility.

For Netlify, connect this repository and select the main branch. `netlify.toml` specifies the Next.js build command and publish directory. Configure optional generation credentials in Netlify's environment settings.

## Tax information and scope

Calculator results are educational estimates for their stated tax years and jurisdictions. Read each tool's assumptions and follow the linked tax authority guidance. Tax rules, deadlines and personal filing obligations can change. TaxHub does not replace qualified professional advice.

## Challenge submission

- [Public GitHub repository](https://github.com/mudit94/TaxHub)
- [Codex evidence pack and eight lifecycle stages](docs/CODEX-EVIDENCE.md)
- [Review and verification guide](docs/REVIEW.md)
- [Automated workflow](.github/workflows/ci.yml)
