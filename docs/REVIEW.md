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

## Manual acceptance checklist and results

Completed on 17 December 2026 using the browser on [the public Netlify site](https://taxhub-cguu.netlify.app/) and a temporary local preview for controlled API failure. All figures and chat prompts were synthetic. These checks exercise the app's behaviour and the displayed source links.

| Area | Result and evidence |
| --- | --- |
| Navigation | **Pass.** Opened the UK country guide, calculator, glossary and planning links. Browser Back returned from the glossary to the UK calculator. |
| Calculator | **Pass.** Selected Australia, India, the US and the UK; calculated employee and self-employed estimates with synthetic annual incomes of 50,000 and 60,000 (800,000 and 900,000 for India) in their respective currencies. Each displayed a tax-year label, jurisdiction scope and authority links. |
| Payments | **Pass.** UK employee gross pay 50,000: blank payment displayed no payment section, payment of 1,000 displayed 6,486 balance due, and payment of 10,000 displayed 2,514 potential refund. |
| Planning | **Pass.** Compared two UK scenarios (50,000 and 60,000 gross), including a take-home difference of 5,837.80. The filing checklist showed 1 of 4 steps checked. Selecting two deadline events started a browser calendar download and displayed a two-date confirmation. |
| Chat | **Pass.** Defined double taxation; requested the current financial year, selected the UK after clarification, and received a generated answer citing the UK calculator. The citation opened that route and chat history remained available. An off-topic spacecraft query received the site-scope response. |
| API fallback | **Pass.** Started an isolated local preview with generation enabled and a mock upstream HTTP 503 response. The browser presented the original UK calculator passage and its citation when generation failed. No production key or service configuration was changed. |
| Responsive layout | **Pass after fix.** Checked desktop 1280×720 and mobile 390×844 viewports. The mobile menu opened using Enter, navigation worked and opening chat focused its input. Initially the panel extended about 3 pixels beyond the viewport; a CSS fix restored 12-pixel horizontal margins in both local and published Netlify retesting. Escape closed the chat and restored keyboard focus to the launcher. |
| Privacy | **Pass with scope.** Reloading preserved both synthetic scenarios; removed both through the comparison UI afterward. Inspected client storage and API request construction in source and verified the provider request contains the expected question, country and public source passages using a mock assertion. Secrets are read server-side and excluded from browser requests. No direct capture of production network payloads or inspection of provider retention policies was conducted. |
| Deployment | **Pass.** Public HTTPS app rendered and the Netlify [chat status endpoint](https://taxhub-cguu.netlify.app/api/chat) returned enabled=true. The live chatbot returned a generated answer with a working site citation. |

The manual verification covers representative journeys and the existing estimates. It does not constitute an independent audit of current tax law, all third-party linked pages, every device or the deployed OpenAI model identifier.
