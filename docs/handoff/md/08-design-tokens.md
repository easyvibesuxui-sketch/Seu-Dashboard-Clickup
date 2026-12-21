# Design tokens

Source: the computed CSS custom properties of the running prototype for each theme (main @ `75484a1`), plus usage counts measured on 8 screens. Machine-readable: [tokens/tokens.json](tokens/tokens.json). Ready-to-use CSS: [tokens/tokens.css](tokens/tokens.css).

Themes and how they are switched (`utms-app.jsx`): `html[data-theme]` is `light` or `dark`; `html[data-skin]` is the theme id (`light`, `dark`, `dim` = „გრაფიტი“ graphite, `skeuo` = „სკევო“ skeuomorphic). Graphite and skeuo are skins layered on the dark theme. The choice is stored in `localStorage['utms.theme.v1']`.

Some token names are historical and do not describe the colour any more, for example `--violet` is a teal in the dark theme and `--indigo`-style pill classes map to blue. Keep the values, rename the tokens in your system, and do not introduce lilac, violet or indigo hues (brand rule).

## Colour tokens per theme

| Token | light | dark | graphite (dim) | skeuo |
|---|---|---|---|---|
| `--accent` | <span class="sw" style="background:#F2AE1F"></span>`#F2AE1F` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` |
| `--accent-2` | <span class="sw" style="background:#F7C24F"></span>`#F7C24F` | <span class="sw" style="background:#FFC84A"></span>`#FFC84A` | <span class="sw" style="background:#FFC84A"></span>`#FFC84A` | <span class="sw" style="background:#FFC84A"></span>`#FFC84A` |
| `--accent-deep` | <span class="sw" style="background:#855A00"></span>`#855A00` | <span class="sw" style="background:#FFD77A"></span>`#FFD77A` | <span class="sw" style="background:#FFD77A"></span>`#FFD77A` | <span class="sw" style="background:#FFD77A"></span>`#FFD77A` |
| `--accent-soft` | <span class="sw" style="background:#FDF1D2"></span>`#FDF1D2` | <span class="sw" style="background:rgba(244,179,38,.14)"></span>`rgba(244,179,38,.14)` | <span class="sw" style="background:rgba(244,179,38,.14)"></span>`rgba(244,179,38,.14)` | <span class="sw" style="background:rgba(244,179,38,.14)"></span>`rgba(244,179,38,.14)` |
| `--amber` | <span class="sw" style="background:#9A5F00"></span>`#9A5F00` | <span class="sw" style="background:#E8A93F"></span>`#E8A93F` | <span class="sw" style="background:#E8A93F"></span>`#E8A93F` | <span class="sw" style="background:#E8A93F"></span>`#E8A93F` |
| `--amber-ink` | <span class="sw" style="background:#8F5A00"></span>`#8F5A00` | <span class="sw" style="background:#F3C579"></span>`#F3C579` | <span class="sw" style="background:#F3C579"></span>`#F3C579` | <span class="sw" style="background:#F3C579"></span>`#F3C579` |
| `--amber-soft` | <span class="sw" style="background:#FAEEDA"></span>`#FAEEDA` | <span class="sw" style="background:rgba(232,169,63,.15)"></span>`rgba(232,169,63,.15)` | <span class="sw" style="background:rgba(232,169,63,.15)"></span>`rgba(232,169,63,.15)` | <span class="sw" style="background:rgba(232,169,63,.15)"></span>`rgba(232,169,63,.15)` |
| `--bg` | <span class="sw" style="background:#EDEFF4"></span>`#EDEFF4` | <span class="sw" style="background:#09090A"></span>`#09090A` | <span class="sw" style="background:#1C1D20"></span>`#1C1D20` | <span class="sw" style="background:#1A1A1C"></span>`#1A1A1C` |
| `--brand` |  | <span class="sw" style="background:#F2AE1F"></span>`#F2AE1F` | <span class="sw" style="background:#F2AE1F"></span>`#F2AE1F` | <span class="sw" style="background:#F2AE1F"></span>`#F2AE1F` |
| `--brand-rgb` |  | `242,174,31` | `242,174,31` | `242,174,31` |
| `--focus` | `0 0 0 3px color-mix(in srgb,#0E2A5E 30%,transparent)` | `0 0 0 3px color-mix(in srgb,#F4B326 30%,transparent)` | `0 0 0 3px color-mix(in srgb,#F4B326 30%,transparent)` | `0 0 0 3px color-mix(in srgb,#F4B326 30%,transparent)` |
| `--green` | <span class="sw" style="background:#0E8F62"></span>`#0E8F62` | <span class="sw" style="background:#3FCB95"></span>`#3FCB95` | <span class="sw" style="background:#3FCB95"></span>`#3FCB95` | <span class="sw" style="background:#3FCB95"></span>`#3FCB95` |
| `--green-ink` | <span class="sw" style="background:#0A7150"></span>`#0A7150` | <span class="sw" style="background:#6FE0B4"></span>`#6FE0B4` | <span class="sw" style="background:#6FE0B4"></span>`#6FE0B4` | <span class="sw" style="background:#6FE0B4"></span>`#6FE0B4` |
| `--green-soft` | <span class="sw" style="background:#E1F3EC"></span>`#E1F3EC` | <span class="sw" style="background:rgba(63,203,149,.14)"></span>`rgba(63,203,149,.14)` | <span class="sw" style="background:rgba(63,203,149,.14)"></span>`rgba(63,203,149,.14)` | <span class="sw" style="background:rgba(63,203,149,.14)"></span>`rgba(63,203,149,.14)` |
| `--ink` | <span class="sw" style="background:#111A2E"></span>`#111A2E` | <span class="sw" style="background:#F5F3EE"></span>`#F5F3EE` | <span class="sw" style="background:#F3F2EE"></span>`#F3F2EE` | <span class="sw" style="background:#EEECE7"></span>`#EEECE7` |
| `--ink-2` | <span class="sw" style="background:#38435A"></span>`#38435A` | <span class="sw" style="background:#D3CFC6"></span>`#D3CFC6` | <span class="sw" style="background:#D6D3CC"></span>`#D6D3CC` | <span class="sw" style="background:#CFCBC3"></span>`#CFCBC3` |
| `--lime` | <span class="sw" style="background:#5E8C10"></span>`#5E8C10` | <span class="sw" style="background:#9CCB4A"></span>`#9CCB4A` | <span class="sw" style="background:#9CCB4A"></span>`#9CCB4A` | <span class="sw" style="background:#9CCB4A"></span>`#9CCB4A` |
| `--lime-ink` | <span class="sw" style="background:#496D08"></span>`#496D08` | <span class="sw" style="background:#B9DC7C"></span>`#B9DC7C` | <span class="sw" style="background:#B9DC7C"></span>`#B9DC7C` | <span class="sw" style="background:#B9DC7C"></span>`#B9DC7C` |
| `--lime-soft` | <span class="sw" style="background:#ECF4DD"></span>`#ECF4DD` | <span class="sw" style="background:rgba(156,203,74,.16)"></span>`rgba(156,203,74,.16)` | <span class="sw" style="background:rgba(156,203,74,.16)"></span>`rgba(156,203,74,.16)` | <span class="sw" style="background:rgba(156,203,74,.16)"></span>`rgba(156,203,74,.16)` |
| `--line` | <span class="sw" style="background:#D5D9E2"></span>`#D5D9E2` | <span class="sw" style="background:#29292D"></span>`#29292D` | <span class="sw" style="background:#383940"></span>`#383940` | <span class="sw" style="background:#2C2C30"></span>`#2C2C30` |
| `--line-2` | <span class="sw" style="background:#E8EAF0"></span>`#E8EAF0` | <span class="sw" style="background:#1E1E21"></span>`#1E1E21` | <span class="sw" style="background:#2F3036"></span>`#2F3036` | <span class="sw" style="background:#242427"></span>`#242427` |
| `--muted` | <span class="sw" style="background:#5E6879"></span>`#5E6879` | <span class="sw" style="background:#A29D93"></span>`#A29D93` | <span class="sw" style="background:#A9A69F"></span>`#A9A69F` | <span class="sw" style="background:#A19D95"></span>`#A19D95` |
| `--muted-2` | <span class="sw" style="background:#59626F"></span>`#59626F` | <span class="sw" style="background:#958F85"></span>`#958F85` | <span class="sw" style="background:#9C9992"></span>`#9C9992` | <span class="sw" style="background:#938F87"></span>`#938F87` |
| `--nav-ai` | <span class="sw" style="background:#FF9BB4"></span>`#FF9BB4` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` |
| `--nav-an` | <span class="sw" style="background:#5FD9AE"></span>`#5FD9AE` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` |
| `--nav-arch` | <span class="sw" style="background:#8A6A12"></span>`#8A6A12` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` |
| `--nav-cal` | <span class="sw" style="background:#FBB65B"></span>`#FBB65B` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` |
| `--nav-dash` | <span class="sw" style="background:#8FB4F7"></span>`#8FB4F7` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` |
| `--nav-drafts` | <span class="sw" style="background:#FBB65B"></span>`#FBB65B` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` |
| `--nav-set` | <span class="sw" style="background:#A7B0C2"></span>`#A7B0C2` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` |
| `--nav-tasks` | <span class="sw" style="background:#67C6E8"></span>`#67C6E8` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` |
| `--on-accent` | <span class="sw" style="background:#261500"></span>`#261500` | <span class="sw" style="background:#161000"></span>`#161000` | <span class="sw" style="background:#161000"></span>`#161000` | <span class="sw" style="background:#161000"></span>`#161000` |
| `--on-primary` | <span class="sw" style="background:#FFFFFF"></span>`#FFFFFF` | <span class="sw" style="background:#161000"></span>`#161000` | <span class="sw" style="background:#161000"></span>`#161000` | <span class="sw" style="background:#161000"></span>`#161000` |
| `--panel` | <span class="sw" style="background:#FFFFFF"></span>`#FFFFFF` | <span class="sw" style="background:#131315"></span>`#131315` | <span class="sw" style="background:#25262A"></span>`#25262A` | <span class="sw" style="background:#222225"></span>`#222225` |
| `--panel-2` | <span class="sw" style="background:#F3F5F8"></span>`#F3F5F8` | <span class="sw" style="background:#1A1A1D"></span>`#1A1A1D` | <span class="sw" style="background:#2D2E33"></span>`#2D2E33` | <span class="sw" style="background:#28282C"></span>`#28282C` |
| `--panel-3` | <span class="sw" style="background:#E8EBF1"></span>`#E8EBF1` | <span class="sw" style="background:#232327"></span>`#232327` | <span class="sw" style="background:#36373D"></span>`#36373D` | <span class="sw" style="background:#151517"></span>`#151517` |
| `--primary` | <span class="sw" style="background:#0E2A5E"></span>`#0E2A5E` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` | <span class="sw" style="background:#F4B326"></span>`#F4B326` |
| `--primary-2` | <span class="sw" style="background:#1C4088"></span>`#1C4088` | <span class="sw" style="background:#FFC84A"></span>`#FFC84A` | <span class="sw" style="background:#FFC84A"></span>`#FFC84A` | <span class="sw" style="background:#FFC84A"></span>`#FFC84A` |
| `--primary-deep` | <span class="sw" style="background:#0B2049"></span>`#0B2049` | <span class="sw" style="background:#FFD77A"></span>`#FFD77A` | <span class="sw" style="background:#FFD77A"></span>`#FFD77A` | <span class="sw" style="background:#FFD77A"></span>`#FFD77A` |
| `--primary-soft` | <span class="sw" style="background:#E3E9F4"></span>`#E3E9F4` | <span class="sw" style="background:rgba(244,179,38,.13)"></span>`rgba(244,179,38,.13)` | <span class="sw" style="background:rgba(244,179,38,.13)"></span>`rgba(244,179,38,.13)` | <span class="sw" style="background:rgba(244,179,38,.13)"></span>`rgba(244,179,38,.13)` |
| `--rose` | <span class="sw" style="background:#C82F51"></span>`#C82F51` | <span class="sw" style="background:#F2626B"></span>`#F2626B` | <span class="sw" style="background:#F2626B"></span>`#F2626B` | <span class="sw" style="background:#F2626B"></span>`#F2626B` |
| `--rose-ink` | <span class="sw" style="background:#A61F3F"></span>`#A61F3F` | <span class="sw" style="background:#F8939A"></span>`#F8939A` | <span class="sw" style="background:#F8939A"></span>`#F8939A` | <span class="sw" style="background:#F8939A"></span>`#F8939A` |
| `--rose-soft` | <span class="sw" style="background:#FBE5EA"></span>`#FBE5EA` | <span class="sw" style="background:rgba(242,98,107,.14)"></span>`rgba(242,98,107,.14)` | <span class="sw" style="background:rgba(242,98,107,.14)"></span>`rgba(242,98,107,.14)` | <span class="sw" style="background:rgba(242,98,107,.14)"></span>`rgba(242,98,107,.14)` |
| `--side-body` | <span class="sw" style="background:rgba(255,255,255,.78)"></span>`rgba(255,255,255,.78)` | <span class="sw" style="background:rgba(255,255,255,.78)"></span>`rgba(255,255,255,.78)` | <span class="sw" style="background:rgba(255,255,255,.78)"></span>`rgba(255,255,255,.78)` | <span class="sw" style="background:rgba(255,255,255,.78)"></span>`rgba(255,255,255,.78)` |
| `--side-hover` | <span class="sw" style="background:rgba(255,255,255,.09)"></span>`rgba(255,255,255,.09)` | <span class="sw" style="background:rgba(255,255,255,.05)"></span>`rgba(255,255,255,.05)` | <span class="sw" style="background:rgba(255,255,255,.05)"></span>`rgba(255,255,255,.05)` | <span class="sw" style="background:rgba(255,255,255,.05)"></span>`rgba(255,255,255,.05)` |
| `--side-ink` | <span class="sw" style="background:#FFFFFF"></span>`#FFFFFF` | <span class="sw" style="background:#FFFFFF"></span>`#FFFFFF` | <span class="sw" style="background:#FFFFFF"></span>`#FFFFFF` | <span class="sw" style="background:#FFFFFF"></span>`#FFFFFF` |
| `--side-line` | <span class="sw" style="background:rgba(255,255,255,.1)"></span>`rgba(255,255,255,.1)` | <span class="sw" style="background:rgba(255,255,255,.07)"></span>`rgba(255,255,255,.07)` | <span class="sw" style="background:rgba(255,255,255,.07)"></span>`rgba(255,255,255,.07)` | <span class="sw" style="background:rgba(255,255,255,.07)"></span>`rgba(255,255,255,.07)` |
| `--side-muted` | <span class="sw" style="background:rgba(255,255,255,.5)"></span>`rgba(255,255,255,.5)` | <span class="sw" style="background:rgba(255,255,255,.5)"></span>`rgba(255,255,255,.5)` | <span class="sw" style="background:rgba(255,255,255,.5)"></span>`rgba(255,255,255,.5)` | <span class="sw" style="background:rgba(255,255,255,.5)"></span>`rgba(255,255,255,.5)` |
| `--sidebar` | <span class="sw" style="background:#0B1C3F"></span>`#0B1C3F` | <span class="sw" style="background:#09090A"></span>`#09090A` | <span class="sw" style="background:#18191C"></span>`#18191C` | <span class="sw" style="background:#18181A"></span>`#18181A` |
| `--sidebar-2` | <span class="sw" style="background:#0E2450"></span>`#0E2450` | <span class="sw" style="background:#111113"></span>`#111113` | <span class="sw" style="background:#202125"></span>`#202125` | <span class="sw" style="background:#1F1F22"></span>`#1F1F22` |
| `--sk-face` |  |  |  | `linear-gradient(145deg,#2A2A2E,#1D1D20)` |
| `--sk-knob` |  |  |  | `radial-gradient(circle at 32% 28%,#3A3A3F,#1E1E21 70%)` |
| `--sk-raise` |  |  |  | `7px 7px 16px rgba(0,0,0,.6),-5px -5px 12px rgba(255,255,255,.028),inset 1px 1px 0 rgba(255,255,255,.07),inset -1px -1px 0 rgba(0,0,0,.4)` |
| `--sk-raise-sm` |  |  |  | `3px 3px 8px rgba(0,0,0,.6),-2px -2px 6px rgba(255,255,255,.03),inset 1px 1px 0 rgba(255,255,255,.08)` |
| `--sk-well` |  |  |  | `inset 3px 3px 7px rgba(0,0,0,.7),inset -2px -2px 5px rgba(255,255,255,.035)` |
| `--sky` | <span class="sw" style="background:#0A7EA8"></span>`#0A7EA8` | <span class="sw" style="background:#52B6DC"></span>`#52B6DC` | <span class="sw" style="background:#52B6DC"></span>`#52B6DC` | <span class="sw" style="background:#52B6DC"></span>`#52B6DC` |
| `--sky-ink` | <span class="sw" style="background:#08627F"></span>`#08627F` | <span class="sw" style="background:#8AD1EC"></span>`#8AD1EC` | <span class="sw" style="background:#8AD1EC"></span>`#8AD1EC` | <span class="sw" style="background:#8AD1EC"></span>`#8AD1EC` |
| `--sky-soft` | <span class="sw" style="background:#DFF1F9"></span>`#DFF1F9` | <span class="sw" style="background:rgba(82,182,220,.15)"></span>`rgba(82,182,220,.15)` | <span class="sw" style="background:rgba(82,182,220,.15)"></span>`rgba(82,182,220,.15)` | <span class="sw" style="background:rgba(82,182,220,.15)"></span>`rgba(82,182,220,.15)` |
| `--teal` | <span class="sw" style="background:#0F8A8A"></span>`#0F8A8A` | <span class="sw" style="background:#49C7C7"></span>`#49C7C7` | <span class="sw" style="background:#49C7C7"></span>`#49C7C7` | <span class="sw" style="background:#49C7C7"></span>`#49C7C7` |
| `--teal-ink` | <span class="sw" style="background:#0B6C6C"></span>`#0B6C6C` | <span class="sw" style="background:#7EDCDC"></span>`#7EDCDC` | <span class="sw" style="background:#7EDCDC"></span>`#7EDCDC` | <span class="sw" style="background:#7EDCDC"></span>`#7EDCDC` |
| `--teal-soft` | <span class="sw" style="background:#DEF2F2"></span>`#DEF2F2` | <span class="sw" style="background:rgba(73,199,199,.16)"></span>`rgba(73,199,199,.16)` | <span class="sw" style="background:rgba(73,199,199,.16)"></span>`rgba(73,199,199,.16)` | <span class="sw" style="background:rgba(73,199,199,.16)"></span>`rgba(73,199,199,.16)` |
| `--violet` | <span class="sw" style="background:#0F766E"></span>`#0F766E` | <span class="sw" style="background:#2BB8A8"></span>`#2BB8A8` | <span class="sw" style="background:#2BB8A8"></span>`#2BB8A8` | <span class="sw" style="background:#2BB8A8"></span>`#2BB8A8` |
| `--violet-ink` | <span class="sw" style="background:#0F5F58"></span>`#0F5F58` | <span class="sw" style="background:#7FDCCF"></span>`#7FDCCF` | <span class="sw" style="background:#7FDCCF"></span>`#7FDCCF` | <span class="sw" style="background:#7FDCCF"></span>`#7FDCCF` |
| `--violet-soft` | <span class="sw" style="background:#DCF1EE"></span>`#DCF1EE` | <span class="sw" style="background:rgba(43,184,168,.15)"></span>`rgba(43,184,168,.15)` | <span class="sw" style="background:rgba(43,184,168,.15)"></span>`rgba(43,184,168,.15)` | <span class="sw" style="background:rgba(43,184,168,.15)"></span>`rgba(43,184,168,.15)` |

## Other custom properties (shadows, gradients, motion)

| Token | light | dark (dim/skeuo: see tokens.json) |
|---|---|---|
| `--bounce` | `cubic-bezier(.34,1.56,.64,1)` | `cubic-bezier(.34,1.56,.64,1)` |
| `--ease` | `cubic-bezier(.4,0,.2,1)` | `cubic-bezier(.4,0,.2,1)` |
| `--glow-md` |  | `0 10px 30px -8px rgba(242,174,31,.45)` |
| `--glow-sm` |  | `0 6px 18px -6px rgba(242,174,31,.55)` |
| `--hairline` |  | `linear-gradient(180deg,rgba(255,255,255,.11),rgba(255,255,255,.02) 38%,transparent 60%)` |
| `--radius` | `16px` | `16px` |
| `--radius-pill` | `999px` | `999px` |
| `--radius-sm` | `10px` | `10px` |
| `--shadow-card` | `0 1px 2px rgba(17,26,46,.05),0 8px 20px -14px rgba(17,26,46,.18)` | `0 1px 0 rgba(255,255,255,.04) inset,0 14px 30px -22px rgba(0,0,0,.9)` |
| `--shadow-inset` | `inset 0 0 0 1px rgba(17,26,46,.05)` | `inset 0 0 0 1px rgba(255,255,255,.04)` |
| `--shadow-pop` | `0 20px 48px -20px rgba(17,26,46,.32),0 2px 8px rgba(17,26,46,.08)` | `0 28px 64px -24px rgba(0,0,0,.85),0 0 0 1px rgba(255,255,255,.06)` |
| `--shadow-soft` | `0 1px 2px rgba(17,26,46,.05)` | `0 1px 2px rgba(0,0,0,.35)` |
| `--sk-glow` |  |  |
| `--spring` | `cubic-bezier(.32,.72,0,1)` | `cubic-bezier(.32,.72,0,1)` |
| `--spring-out` | `cubic-bezier(.22,1,.36,1)` | `cubic-bezier(.22,1,.36,1)` |

## Typography

Family stack: `"HelveticaNeueGEO", "HelveticaWorld", "Noto Sans Georgian", system-ui, -apple-system, sans-serif`. Body 14 px / 1.5. Helvetica Neue LT GEO and Helvetica World are licensed and not included; buy the licence or ship Noto Sans Georgian only. Every label set in uppercase becomes Georgian Mtavruli capitals, so the fallback font must contain U+1C90–U+1CBF (Noto Sans Georgian does).

Text styles in use (font-size / line-height, weight; count of text elements on 8 screens):

| Style | Count |
|---|---|
| 12px/18px 400 | 622 |
| 12px/18px 700 | 207 |
| 13px/19.5px 600 | 155 |
| 12px/14.4px 400 | 135 |
| 12px/12px 600 | 114 |
| 14px/21px 700 | 102 |
| 12px/normal 400 | 98 |
| 10px/15px 700 | 94 |
| 12px/18px 600 | 90 |
| 10.5px/12.6px 600 | 56 |
| 12.5px/18.75px 400 | 49 |
| 10px/normal 700 | 47 |
| 13.5px/20.25px 600 | 40 |
| 13.5px/17.55px 400 | 40 |
| 12px/14.4px 700 | 39 |
| 13px/normal 600 | 38 |
| 12px/18.6px 400 | 38 |
| 12px/normal 600 | 31 |
| 13px/normal 400 | 31 |
| 12.5px/normal 600 | 26 |
| 12.5px/normal 400 | 25 |
| 16px/24px 700 | 25 |
| 17px/25.5px 700 | 24 |
| 12.5px/18.75px 600 | 23 |
| 17px/18.7px 700 | 22 |
| 13px/17.55px 600 | 22 |
| 13px/19.5px 400 | 19 |
| 12px/12px 700 | 18 |
| 12.5px/18.75px 700 | 17 |
| 10.5px/12.6px 700 | 16 |

## Radius

| Radius | Count |
|---|---|
| 50% | 434 |
| 999px | 428 |
| 9px | 330 |
| 4px | 272 |
| 10px | 227 |
| 13px | 150 |
| 3px | 96 |
| 14px | 93 |
| 12px | 87 |
| 8px | 67 |
| 16px | 60 |
| 6px | 53 |
| 11px | 33 |
| 7px | 26 |
| 5px | 21 |
| 2px | 5 |

## Spacing

The prototype has no spacing tokens; these are the gaps used by flex/grid containers (count of containers):

| Gap | Count |
|---|---|
| normal | 1111 |
| 6px | 493 |
| 12px | 258 |
| 8px | 222 |
| 7px | 196 |
| 10px | 175 |
| 14px | 172 |
| 5px | 143 |
| 2px | 104 |
| 16px | 70 |
| 9px | 52 |
| 20px | 36 |
| 3px | 28 |
| 4px | 27 |
| 1px | 26 |
| 0px 13px | 23 |

Suggested scale for the build: 4, 6, 8, 10, 12, 14, 16, 18, 24, 32 px.

## Shadow

| box-shadow (light) | Count |
|---|---|
| `rgb(232, 234, 240) 0px 0px 0px 1px inset` | 128 |
| `rgba(17, 26, 46, 0.32) 0px 20px 48px -20px, rgba(17, 26, 46, 0.08) 0px 2px 8px 0px` | 60 |
| `rgba(17, 26, 46, 0.05) 0px 1px 2px 0px, rgba(17, 26, 46, 0.18) 0px 8px 20px -14px` | 48 |
| `rgba(17, 26, 46, 0.05) 0px 1px 2px 0px` | 32 |
| `rgb(138, 147, 163) 0px 0px 0px 1.5px inset` | 20 |
| `rgb(17, 154, 140) 0px 0px 0px 1.5px inset` | 17 |
| `rgb(245, 158, 11) 0px 0px 0px 1.5px inset` | 16 |
| `rgb(59, 111, 212) 0px 0px 0px 1.5px inset` | 15 |
| `rgb(16, 185, 129) 0px 0px 0px 1.5px inset` | 13 |
| `rgb(244, 63, 94) 0px 0px 0px 1.5px inset` | 12 |
| `rgb(14, 165, 233) 0px 0px 0px 1.5px inset` | 11 |
| `rgba(255, 255, 255, 0.1) -1px 0px 0px 0px inset` | 8 |

## Z-index

| z-index | Example selectors |
|---|---|
| 0 | `.mo-pill` |
| 1 | `.ai-insight>*`, `.cs-step .sn`, `.grp-mhead` |
| 2 | `.gantt-row .gbar .lbltext`, `.ob-ring+.ob-card` |
| 3 | `.gantt-today`, `.ms-mention`, `.ob-card` |
| 4 | `.an-exp`, `.mx-acts` |
| 5 | `.mo-exit`, `.sz button[data-tip]::after`, `/* call */ .ms-call` |
| 20 | `/* sheets */ .mx-sheet` |
| 25 | `/* note */ .mx-note` |
| 28 | `/* lightbox */ .mx-lb` |
| 30 | `.aiw-rail`, `.app-side:not(.wide) .side-toggle`, `/* menu */ .mx-menu` |
| 39 | `.org-scrim` |
| 40 | `.act-ico .tip`, `.ai-trigger`, `.fn-tip` |
| 41 | `.ed-dock` |
| 50 | `.topbar`, `[data-theme="dark"] .topbar` |
| 59 | `/* 2 · ორი მცურავი ღილაკი ვერტიკალურად ეწყობა` |
| 60 | `.role-pop`, `.scrim-inv`, `.side-res-flyout` |
| 61 | `.an-drop`, `.drop`, `.top-res-flyout` |
| 62 | `.cs-chip .tip` |
| 70 | `.pop`, `.tb-search-wrap.on` |
| 81 | `/* M2 · ყველა popover მობაილზე ეკრანის სიგანის ფურცელია — აღ` |
| 82 | `.tb-search-wrap.on .tb-search`, `/* გახსნილი ძიება — სრული სიგანის ველი` |
| 83 | `.tb-search-wrap.on .tb-search-x` |
| 89 | `.ai-overlay` |
| 90 | `.ai-panel`, `.ms-panel`, `.role-pop` |
| 100 | `/* ============ MODAL / DRAWER ============ */ .modal-overla` |
| 101 | `.modal` |
| 110 | `.side-scrim` |
| 120 | `.app-side` |
| 150 | `/* Morph ghosts / page crossfade */ .mo-ghost` |
| 180 | `/* ---------- dialog ---------- */ .vc-scrim` |
| 200 | `/* ============ TOAST / SCRIM ============ */ .toast`, `/* ── ონბორდინგი ── */ .ob-root` |
| 400 | `.skip` |
| 1000 | `.usel-pop` |
| 10000 | `.utms-tip` |

## Motion

Named easings (`utms-motion.css`): `--spring: cubic-bezier(.32,.72,0,1)`, `--spring-out: cubic-bezier(.22,1,.36,1)`, `--bounce: cubic-bezier(.34,1.56,.64,1)`. All motion uses transform and opacity only and is switched off under `prefers-reduced-motion: reduce`.

| Duration in CSS | Uses |
|---|---|
| .15s | 15 |
| .14s | 10 |
| .2s | 10 |
| .12s | 9 |
| .18s | 8 |
| .3s | 8 |
| .35s | 8 |
| .16s | 7 |
| .6s | 7 |
| .25s | 5 |
| 1s | 5 |
| .5s | 5 |

| Easing | Uses |
|---|---|
| `linear` | 38 |
| `ease-in-out` | 4 |
| `cubic-bezier(.34,1.56,.64,1)` | 3 |
| `cubic-bezier(.4,0,.2,1)` | 2 |
| `ease-out` | 2 |
| `cubic-bezier(.32,.72,0,1)` | 2 |
| `cubic-bezier(.34,1.24,.44,1)` | 1 |
| `cubic-bezier(.22,1,.36,1)` | 1 |
| `cubic-bezier(.2,.8,.2,1)` | 1 |

## Breakpoints

The app switches to narrow mode at **max-width 1024 px** (sidebar becomes a drawer, `utms-app.jsx` matchMedia). Other media queries in the CSS by max-width:

| max-width | Rules |
|---|---|
| 1500px | 1 |
| 1280px | 1 |
| 1240px | 2 |
| 1180px | 2 |
| 1100px | 5 |
| 1024px | 7 |
| 1000px | 1 |
| 980px | 1 |
| 900px | 14 |
| 880px | 1 |
| 820px | 15 |
| 760px | 6 |
| 720px | 4 |
| 700px | 12 |
| 640px | 2 |
| 560px | 3 |
| 460px | 1 |
| 440px | 2 |
| 392px | 1 |
| 374px | 3 |

Other media features: `(hover:none)`, `(max-height:520px)`, `(max-height:600px)`, `(min-height:660px)`, `(min-width:1025px)`, `(min-width:821px)`, `(prefers-reduced-motion:reduce)`
