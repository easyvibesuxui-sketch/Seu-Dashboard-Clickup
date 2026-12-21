# Overview

Developer handoff for the **SEU UTMS Dashboard** (University Task Management System for SEU), built from the clickable prototype in the repository `easyvibesuxui-sketch/Seu-Dashboard-Clickup`, branch `main` at commit `75484a1`.

- Live prototype: [https://easyvibesuxui-sketch.github.io/Seu-Dashboard-Clickup/](https://easyvibesuxui-sketch.github.io/Seu-Dashboard-Clickup/)
- This handoff online: [https://easyvibesuxui-sketch.github.io/Seu-Dashboard-Clickup/docs/handoff/](https://easyvibesuxui-sketch.github.io/Seu-Dashboard-Clickup/docs/handoff/)
- Everything in one file: [seu-utms-handoff.zip](https://github.com/easyvibesuxui-sketch/Seu-Dashboard-Clickup/releases/download/handoff-v1/seu-utms-handoff.zip) (this folder plus the prototype source at `75484a1`, without the licensed Helvetica fonts)
- Product brief by the owner (Georgian): [reference/utms-product-brief.ka.md](reference/utms-product-brief.ka.md)

## What the product is

UTMS is a task and initiative management system for a university. Work is organised in spaces (faculties and administration), tasks break down into three levels, every task moves through seven statuses, budgets are in GEL, and every action is written to an audit log. An AI assistant creates tickets from conversations and voice, answers questions from an organisation knowledge base and helps plan. The UI language is Georgian. In this package Georgian UI strings are quoted verbatim with an English gloss.

The prototype is React 18 loaded from a CDN with in-browser Babel, without a build step or a backend. All data is mock data in memory and `localStorage`. Treat it as the specification of behaviour and look, not as code to port. Chapter 13 lists what is simulated and what you must build.

## What is in this package

| Chapter | Contents |
|---|---|
| 01 Overview | this page |
| 02 Product and roles | purpose, users, 6 roles, permission matrix, AI-ticket permissions, sharing, delete approval, backup |
| 03 Status model | 7 statuses, transitions and who may trigger them, draft vs ticket |
| 04 Business rules | task hierarchy, GEL budget roll-up, dates roll-up, KPI, audit log, AI tickets without deadline |
| 05 Information architecture | app shell, routes, deep links, navigation, breakpoints |
| 06 Screens | 43 screens and states; desktop 1440 light + dark, mobile 390; purpose, data, actions, validation, messages |
| 07 Markup and redlines | 43 annotated screens (numbered callouts + legend) and 33 component redlines measured from the live DOM |
| 08 Design tokens | colours for 4 themes, typography, radius, spacing, shadow, z-index, motion, breakpoints (tokens/tokens.json, tokens/tokens.css) |
| 09 Components | every reusable component with variants, states, props and where it is used |
| 10 Icons and assets | 79 SVG icons (icons/, icons.json), 3 Lottie files, fonts, licences |
| 11 Data model | entities, fields, enums, sample values, every localStorage key and its server replacement (data/data-model.json) |
| 12 API proposal | REST endpoints derived from the data model and the UI actions (api/openapi.yaml). A proposal: no API exists yet |
| 13 Prototype vs real | what is simulated, what to build |
| 14 Accessibility and open items | WCAG 2.2 AA notes, open audit findings, open product questions |

## Files

| Path | What |
|---|---|
| index.html | this handoff as one browsable page |
| HANDOFF.md | the same content as one Markdown file |
| md/ | the chapters as separate Markdown files |
| screens/ | 133 screenshots: `<id>-light.png`, `<id>-dark.png` (1440 wide), `<id>-mobile.png` (390 wide), plus `<id>-dim.png` / `<id>-skeuo.png` for 3 key screens |
| markup/ | `<id>-annotated.png` with numbered callouts, `<id>.json` with the callout boxes (selector, size, position) |
| redlines/ | one image per key component with size, padding, radius and type; values in chapter 07 |
| tokens/ | tokens.json, tokens.css |
| icons/, icons.json | one SVG per icon, 24×24, stroke = currentColor; prototype name → Lucide name |
| data/data-model.json | machine-readable data model |
| api/openapi.yaml | OpenAPI 3 proposal |
| reference/ | owner product brief (Georgian) |

## How the screenshots were made

Headless Chromium on the prototype at `75484a1`, served locally. Each screen opens in a fresh browser profile with the onboarding tour already dismissed (except the onboarding screen), reduced motion on and toasts allowed to fade out. Desktop shots are 1440 px wide and as tall as the scrolling content (capped at 4200 px). Mobile shots are 390 px wide. The default mock dataset is used; the empty and error states use the prototype's dataset switcher (`utms.dataset.v1` = `empty` / `error`). The licensed Helvetica fonts are not in the repository, so all text renders in Noto Sans Georgian, the font the production build falls back to as well.

## Ground rules from the design owner

- Brand: accent yellow `#F2AE1F`, navy `#021B50`. Do not introduce lilac, violet or indigo colours.
- Georgian text must never render in a system font: ship Noto Sans/Serif Georgian (OFL) as the fallback after the licensed Helvetica faces.
- Minimum text size 12 px; motion only with transform/opacity and off under `prefers-reduced-motion`.
- Target WCAG 2.2 AA.
