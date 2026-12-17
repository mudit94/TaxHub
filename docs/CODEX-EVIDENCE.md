# Build with Codex — TaxHub evidence pack

- **Project** — TaxHub
- **Repository** — [mudit94/TaxHub](https://github.com/mudit94/TaxHub)
- **Live project** — [TaxHub on Netlify](https://taxhub-cguu.netlify.app/)
- **Repository creation** — 15 December 2026, confirmed through GitHub repository metadata.
- **Evidence prepared** — 17 December 2026

## Problem and intended users

People exploring taxes across countries often need to navigate multiple sources and unfamiliar terminology. TaxHub assembles country guides, educational calculators, deadlines and planning tools, with links to relevant authorities and site guidance. The target audience includes individuals researching tax, employees, self-employed people and people planning an international move.

## Lifecycle evidence

The following table combines repository history with the December 17 submission-preparation work. Early stages are reconstructed from the implemented product and commits. They are not records of separate earlier Codex sessions.

| Stage | Work and evidence |
| --- | --- |
| Understand | Defined the problem and intended audience above. The original product embeds country resources and guidance in [data.js](../data.js). |
| Plan | Defined a dependency-free SPA, country-specific modules, scoped estimates and an optional server-side generation path. See [README](../README.md) and [AGENTS.md](../AGENTS.md). |
| Build | Initial website, persistent chatbot, Netlify generation, error reporting and glossary expansion are recorded in the commits below. |
| Test | Added the reproducible Node test suite in [tests](../tests). It requires no API key. See the verification record below. |
| Review | Conducted a source review of the calculator, retrieval, API and storage paths. Exercised the live browser journeys, corrected a mobile chat overflow defect, and recorded results in [REVIEW.md](REVIEW.md). |
| Document | Created setup and architecture documentation, a contributor guide reference and this evidence pack. |
| Ship | Confirmed the public GitHub repository and verified the [live Netlify deployment](https://taxhub-cguu.netlify.app/), including a generated chatbot answer and working citation. A runnable local preview is also documented. |
| Automate | Added [GitHub Actions CI](../.github/workflows/ci.yml) for pushes, pull requests, manual runs and weekly regression checks. |

## Historical commit evidence

| Date | Commit | Description |
| --- | --- | --- |
| 2026-12-15 | [18afa57](https://github.com/mudit94/TaxHub/commit/18afa57) | Initial TaxHub website |
| 2026-12-15 | [70d252b](https://github.com/mudit94/TaxHub/commit/70d252b) | Site-wide TaxHub chatbot and source-backed answers |
| 2026-12-16 | [4318197](https://github.com/mudit94/TaxHub/commit/4318197) | Chat placement clear of Netlify badge |
| 2026-12-16 | [b49d7e3](https://github.com/mudit94/TaxHub/commit/b49d7e3) | OpenAI generation on Netlify |
| 2026-12-16 | [399cc68](https://github.com/mudit94/TaxHub/commit/399cc68) | Chatbot upstream failure categories |
| 2026-12-17 | [b58be62](https://github.com/mudit94/TaxHub/commit/b58be62) | Double taxation glossary definitions |

## Codex capabilities and models

| Capability | Evidence |
| --- | --- |
| Repository exploration and history inspection | Examined the actual Git history, file structure and source modules in preparation for submission. |
| Code generation and editing | Wrote tests, CI, ignored local secrets and authoring documentation. |
| Terminal execution | Ran the dependency-free Node test runner, checked syntax and verified Git whitespace. |
| GitHub connector | Confirmed the public repository and creation timestamp using repository metadata. |
| Browser computer use | Tested production navigation, calculators, payments, planning, chat, storage persistence, export and responsive layout. Verified local fallback with a mocked upstream failure and retested the mobile layout correction. |
| Review and documentation | Reviewed implementation paths and reported specific limitations in the review guide. |

The submission preparation used **Codex (GPT-6, as identified in the assistant session)**. The precise Codex model variants used for the earlier commits were not recorded in the available history and should be filled from the original Codex session history if available.

The product's optional generation is configured with the default model identifier `gpt-6.1-terra` in [chat-api.mjs](../chat-api.mjs), overridable with `OPENAI_MODEL`. Live generation was verified through the browser. The deployed runtime model identifier was not independently verified.

## Verification record

Run `node --test` from the repository root to reproduce the automated checks. The API tests mock the provider and the local-server test runs with generation disabled. No real customer information or credentials are needed.

On 17 December 2026, all **11 automated tests passed** locally with Node.js v26.14.0. JavaScript syntax checks passed for the repository scripts and tests. The local preview served the homepage, referenced scripts and styles, denied a request for Git configuration, and returned the expected unavailable status when generation was disabled.

GitHub Actions also completed successfully on [submission commit cd50935](https://github.com/mudit94/TaxHub/commit/cd509355c64b1ec911de7b12ca7d9acb64b8602c) with Node.js 24 on Ubuntu. See [successful CI run](https://github.com/mudit94/TaxHub/actions/runs/50105576758).

Manual browser acceptance was completed on 17 December 2026. All nine checklist areas were exercised, with the mobile layout defect corrected and retested locally and on the published Netlify site. Production generation returned a source-backed response, and a controlled local failure returned the original source passage. The [detailed acceptance record](REVIEW.md#manual-acceptance-checklist-and-results) reports the individual results, example figures, privacy verification scope and viewport sizes.

All 11 tests passed again after the acceptance changes. The [acceptance commit](https://github.com/mudit94/TaxHub/commit/7fa5c70286366ca9b0efe48237642b1debad0728) also passed [GitHub Actions](https://github.com/mudit94/TaxHub/actions/runs/50107360829). A fresh visit to the live Netlify glossary confirmed the corrected mobile panel's 12-pixel margins and working Escape key focus restoration.

## Submission boundaries

The repository and live application were publicly accessible during review. The challenge window's actual start date and individual eligibility remain for the project owner to confirm against the organizer's rules. The owner should also confirm the provenance of project content and absence of confidential employer or customer material. The documented local preview remains available as a runnable alternative.
