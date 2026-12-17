# TaxHub

TaxHub is a free-to-access, browser-based guide to exploring international tax systems. It brings tax terminology, country resources, estimates and practical planning tools together in one place.

**Live project:** [taxhub-cguu.netlify.app](https://taxhub-cguu.netlify.app/)

## Try it locally

Install [Node.js 24 LTS](https://nodejs.org/). No packages, account or API key are required for the core app.

```sh
git clone https://github.com/mudit94/TaxHub.git
cd TaxHub
node server.mjs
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

For example, on PowerShell set the current session's environment using a secure secret entry mechanism before starting the server. The default configured model identifier is defined in `chat-api.mjs`.

With generation enabled, the chatbot sends the question and selected public TaxHub passages to the OpenAI API. Avoid including sensitive personal information in questions. Saved scenarios and quotes use browser local storage.

## Development and tests

```sh
node --test
git diff --check
```

The tests use Node's built-in test runner, VM and mocked HTTP responses. They cover all four calculator models, payment estimates, calendar export, search relevance, storage validation, the chat API and the local preview. GitHub Actions runs syntax checks and tests on pushes, pull requests, weekly and on demand. No API credentials are necessary.

See [AGENTS.md](AGENTS.md) for contributor and Codex instructions, and [the review and test guide](docs/REVIEW.md) for manual checks and limitations.

## Architecture and deployment

- `index.html`, `styles.css` and `app.js` provide a dependency-free single-page app with hash routes.
- Feature modules share country, calculator, filing, glossary and deadline data.
- `chat-content.js` indexes public site content. `chat.js` handles conversation and source navigation.
- `chat-api.mjs` requests structured generated responses with source indices. `server.mjs` and the Netlify function share that logic.

For Netlify, connect this repository, select the main branch and publish the repository root with no build command. The serverless function is in `netlify/functions/chat.mjs`. Configure optional generation credentials in Netlify's environment settings. The local preview above is a runnable submission path independent of Netlify.

## Tax information and scope

Calculator results are educational estimates for their stated tax years and jurisdictions. Read each tool's assumptions and follow the linked tax authority guidance. Tax rules, deadlines and personal filing obligations can change. TaxHub does not replace qualified professional advice.

## Challenge submission

- [Public GitHub repository](https://github.com/mudit94/TaxHub)
- [Codex evidence pack and eight lifecycle stages](docs/CODEX-EVIDENCE.md)
- [Review and verification guide](docs/REVIEW.md)
- [Automated workflow](.github/workflows/ci.yml)
