# Review and verification

## Automated checks

Run `node --test` and syntax-check the JavaScript files with `node --check`. The tests exercise representative calculations in the existing tax models using synthetic inputs. They establish implementation regression coverage. A current legal or financial content audit requires separate verification against the linked authorities.

## Code review

The submission review examined calculator models and their assumptions, shared retrieval, generated-answer validation, server and Netlify endpoints, and browser storage validation.

Existing safeguards include server-side API credentials, same-origin JSON checks on chat requests, a request length limit, structured responses, validated citation indices, an API timeout, local retrieval fallback and an IP-based rate limit configuration for Netlify.

Remaining review areas:

- Public chat API callers can supply their own source passages. A future stricter grounding boundary could resolve trusted source identifiers on the server.
- Netlify reads the request body before passing it to the shared size validator. Deployment-level request limits and usage monitoring should be considered when operating the optional service.
- Tax-year rollover and source accuracy require periodic human review.
- Browser local storage can expose saved estimates or quotes to other people using the same browser profile.
- The automated suite does not exercise a real model, responsive rendering or full browser interaction.

## Manual acceptance checklist

Use synthetic figures and run the local preview.

| Area | Check |
| --- | --- |
| Navigation | Open country, calculator, glossary and planning routes and use browser Back. |
| Calculator | Select each supported country, vary income and employment type, inspect tax-year label and sources. |
| Payments | Enter no payment, a partial payment and a payment above the estimate. |
| Planning | Save and compare scenarios, tick filing checklist items, export selected calendar events. |
| Chat | Ask for a definition, ask for the current tax year and clarify the country, ask an unrelated question, follow a source link. |
| API fallback | Enable generation in a test environment and simulate a failed request. Confirm local guidance remains available. |
| Responsive layout | Check narrow and wide viewports, navigation, keyboard focus and chatbot placement. |
| Privacy | Confirm browser storage and API requests contain only expected data and never a secret. |
| Deployment | Confirm the deployed site or local preview loads and its navigation and chatbot operate. |

The checklist is a repeatable acceptance procedure. Completion of individual manual checks should be recorded with the date and result.
