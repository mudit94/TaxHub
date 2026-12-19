# Repository Guidelines

## Project Structure & Module Organization

TaxHub is a tax guidance website built with Next.js, React, TypeScript, JavaScript and CSS.

- `app/` defines the React/TypeScript shell and Next.js API route. `app.js` manages the existing hash-based feature routes, and `styles.css` defines shared styling.
- `scripts/prepare-runtime.mjs` assembles the existing classic scripts for the browser and runs before development and production builds.
- `data.js`, `glossary.js`, and feature modules such as `calculator.js`, `filing.js`, and `deadlines.js` contain tax information and interactive tools.
- `chat.js`, `chat-content.js`, and `chat.css` implement the persistent chatbot and its site-content retrieval.
- `chat-api.mjs` provides shared OpenAI generation logic. `server.mjs` provides a compatible local preview command, and the Next.js route and Netlify function share the same server-side request handler.

## Build, Test, and Development Commands

Use a current Node.js LTS release. Install dependencies using `npm ci`.

- `npm run dev` starts the preview at `http://127.0.0.1:8766`.
- `npm run build` creates a production build; `npm start` serves it.
- `npm run typecheck` checks TypeScript.
- `node --check chat.js` checks JavaScript syntax. Repeat for modified `.js` and `.mjs` files.
- `git diff --check` checks changes for whitespace errors.
- `npm test` runs the automated regression and Next.js preview smoke tests.

## Coding Style & Naming Conventions

Use two-space indentation, single quotes, and descriptive camelCase identifiers. Keep feature-specific scripts and styles named consistently, such as `filing.js` and `filing.css`. Follow existing script loading order and hash-based routes, such as `#calculator/GB`. Reuse existing tax models and glossary entries for chatbot answers instead of duplicating data. No dedicated formatter or linter is configured.

## Testing Guidelines

Run the automated suite in `tests/` for logic changes. It uses Node.js assertions and mocked API responses. No coverage threshold is configured. In the browser, verify calculations, country selection, source links, and responsive layouts. Test chatbot changes with relevant questions, country clarification, off-topic prompts, API failure, and navigation between pages.

## Commit & Pull Request Guidelines

Use concise imperative commit messages, such as “Add double taxation glossary definitions.” Keep changes focused and describe the rationale, testing performed, and known limitations in pull requests. Include screenshots for visual changes and link an issue when applicable. Netlify deploys `main` to production.

## Security & Tax Content

Set `OPENAI_API_KEY` only in the server environment or Netlify secrets. `OPENAI_MODEL` optionally overrides the default model. Never commit credentials. Verify tax claims against official sources, preserve jurisdiction and tax-year qualifications, and avoid presenting estimates as personalized filing advice.
