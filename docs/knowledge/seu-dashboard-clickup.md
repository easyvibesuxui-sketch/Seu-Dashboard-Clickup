# Seu — UTMS Dashboard (repo Seu-Dashboard-Clickup): handover
(შეჯამება აწყობილია მხოლოდ repo-ს კოდიდან, README/CLAUDE.md-დან და git ისტორიიდან, 2026-12-18. repo აქტიურად იცვლება: ბოლო commit იმავე დღისაა.)

## 0. პროექტის ბარათი
- **Repo:** `easyvibesuxui-sketch/Seu-Dashboard-Clickup`, მთავარი ბრენჩი `main` (HEAD `eab0432`, 2026-12-18 08:24). სულ 40 commit (2026-12-10 – 2026-12-18), აქედან 6 merge. ავტორები: Claude 29, `easyvibesuxui-sketch` 5 (PR merge-ები), Mondo (AI Lab) 3, Paperclip 2, Mondo(CEO) 1.
- **სხვა ბრენჩები** (ყველა უკვე `main`-შია, `main`-ზე წინ არცერთი არ არის):
  - `claude/nifty-rubin-ygx3b9` (HEAD `9522e62`, 2026-12-11): ძირითადი სამუშაო ბრენჩი; clone-ის მიხედვით GitHub-ის default ბრენჩიც ესაა. `main`-ში შევიდა PR #1–#5-ით.
  - `claude/project-thread-at49nl` (HEAD `7ab8360`, 2026-12-17): ერთი commit, სამი UX ბაგის გასწორება. PR #6. `main`-ში merge commit-ის გარეშეა.
  - `mondo/voice-assistant` (HEAD `4907e68`, 2026-12-18, Mondo-ს სამუშაო): ერთი commit „Voice AI assistant prototype: talk -> agreement -> ticket-AI draft“. ხმოვანი საუბარი AI ასისტენტთან (Claude / Gemini / ჰიბრიდი, სცენარით, მოდელის გამოძახების გარეშე), შეთანხმების ბარათი, „Agreed“-ზე თიქეთის AI დრაფტს ქმნის (წყარო „ხმოვანი საუბარი“). პარამეტრებში დაემატა ხმოვანი რეჟიმები, „AI ცოდნა“ და ორგ. სტრუქტურის ხე (ფაკულტეტი → დეპარტამენტი → ერთეული, SSO-ს მონაცემებით). ფაილები `utms-voice.jsx`, `utms-voice.css`. `main`-ზე მას მოჰყვა `0f21ee9` (Mondo(CEO)): „Agreed“-ის მერე ბარათი შედეგამდე ისქროლება.
  - `mondo/org-knowledge` (= `main`, HEAD `eab0432`, Mondo-ს სამუშაო, AIL-168): `19a3ecf` „Organization knowledge upload + ticket AI routing by duties and strategy“ და `eab0432` (აიკონის გასწორება). პარამეტრები › „ორგ. ცოდნა“: 4 ჩანართი (სტრუქტურა, ერთეულების ფუნქციები, თანამშრომლების მოვალეობები, სტრატეგია და სამოქმედო გეგმა), CSV/JSON ატვირთვა, გადახედვა გამოყენებამდე, ვერსიები, CSV შაბლონები; XLSX/DOCX/PDF სიმულირებულია. თიქეთის AI დრაფტზე სთავაზობს შემსრულებელს მიზეზით, გადამისამართებას, ფორმულირებას, ვადას, მითითებებს და სტრატეგიულ კავშირს. ფაილები `utms-orgknow.jsx`, `utms-orgknow.css`.
  - Mondo (AI Lab)-ის კიდევ 3 commit `nifty-rubin`-ზეა (`795bdf8`, `68f1eb9`, `9522e62`): ქართული ფონტის fallback (Noto) და მისი გასწორება.
- **PR:** #1–#5 (`nifty-rubin` → `main`, ყველა merge-ულია, 2026-12-11), #6 (`project-thread`, `7ab8360`; commit `main`-შია). სხვა PR არ ჩანს.
- **Live:** https://easyvibesuxui-sketch.github.io/Seu-Dashboard-Clickup/ (repo-ში `.nojekyll`; `795bdf8`-ის ტექსტი GitHub Pages-ს ახსენებს; `curl -sI` აბრუნებს 200-ს, `last-modified` 2026-12-18 08:25, და გვერდზე `utms-orgknow` ჩანს, ანუ `main`-ის შიგთავსია). Pages-ის პარამეტრები repo-ში არ ჩანს.
- **Stack:** React 18.3.1 (UMD, development build) + Babel standalone 7.29 ბრაუზერში, lottie-web 5.12.2. სამივე unpkg.com-დან იტვირთება. build ნაბიჯი, backend და მონაცემთა ბაზა არ არის; მდგომარეობა `localStorage`-შია. აიკონები Lucide (ISC). ფონტები: Noto Sans/Serif Georgian (OFL, repo-შია), Helvetica Neue LT GEO და Helvetica World (ფასიანი, repo-ში არ არის).
- **გაშვება:** `python3 -m http.server 8000` → http://localhost:8000/ (`index.html` გადაგიყვანს `UTMS Dashboard.html`-ზე). ინტერნეტი საჭიროა (unpkg). ავტომატური ტესტები არ არის.
- **დიზაინის ასლები (მხოლოდ მინიშნება):** `/opt/projects/knowledge/artifacts/seu/seu/`, `/opt/projects/knowledge/artifacts/seu/seu-utms-doc/utms.md`.

## 1. მიზანი
README-ს მიხედვით: UTMS-ის (University Task Management System) dashboard-ის პროტოტიპი SEU-სთვის, უნივერსიტეტის ამოცანების, პროექტებისა და თიქეთების სამართავად. ინტერფეისი ქართულადაა. პროტოტიპი რეალურ სისტემად უნდა იქცეს თუ არა, ვისთვის კეთდება (უნივერსიტეტის შეკვეთა თუ კონცეფცია) და რა კავშირი აქვს ClickUp-თან, უცნობია: ClickUp კოდში არსად არ იხსენიება, მხოლოდ repo-ს სახელშია.

## 2. რა გაკეთდა
- **საწყისი იმპორტი** (`1b0d7d8`): ექსპორტირებული დიზაინ-პროექტი. აპლიკაცია, პრეზენტაციები, UX აუდიტის გვერდები, სტილები, lottie, სქრინშოტები.
- **გვერდები:** `UTMS Dashboard.html` (მთავარი აპი, `utms-*.jsx` / `utms-*.css`), `UTMS Dashboard (standalone).html` (ერთფაილიანი), `UTMS Deck.html` / `v2` / `v3` (პრეზენტაციები), `UTMS UX Audit.html`, `UTMS Before-After.html`, `direction-A-light.html` / `B-nested` / `C-dark-rail` (ვიზუალური მიმართულებები), `screenshots/*.html` (desktop/mobile ჩარჩოები).
- **აპის ეკრანები** (`utms-app.jsx`, hash routing): dashboard, ამოცანები (სია / Kanban / Gantt), AI თიქეთები, დრაფტები, draftbox, ამოცანის ბარათი, კალენდარი, ძიება, შეტყობინებები, არქივი, ანალიტიკა, მესენჯერი AI ასისტენტით (Bond), პარამეტრები, onboarding.
- **როლები (6):** Administrator, Head (სამსახურის უფროსი / დეკანი), Author, Owner (ძირ. შემსრულებელი), Curator, Stakeholder (ჩართული მხარე, read-only).
- **სტატუსები (7):** პროექტი (draft), შესრულების მოლოდინში, მიმდინარე, ცვლილების მოლოდინში, დამტკიცების მოლოდინში, დამტკიცებული, შეჩერებული.
- **სატესტო მონაცემები:** რეჟიმები ნორმალური / 150 / 300 ამოცანა / ცარიელი / შეცდომა (`utms-dataset.jsx`). ხალხი და ამოცანები ნიმუშებია.
- **ისტორია ეტაპებად:**
  - 2026-12-10: სტატუსის multi-select ფილტრი; დრაფტი იხსნება ნახვის რეჟიმში; „AI თიქეთები“ სექცია და „AI“ ნიშანი; სტატუსის შეცვლა ბარათიდან; AI-ის წყარო ცალკე სექციად; Bond ქმნის დრაფტს ან თიქეთს; ადმინი წყვეტს, ვის შეუძლია AI თიქეთის შექმნა და ვისთვის; UX აუდიტის გასწორებები; „დრაფტები“ სივრცე და „გათიქეთება“.
  - 2026-12-11: მესენჯერში ჩატები/თიქეთები გადამრთველი; საკუთარი dropdown (`USelect`) 35 native `<select>`-ის ნაცვლად; Lucide აიკონები; ქართული ფონტის fallback; PR #1–#5.
  - 2026-12-17: `7ab8360` უვადო AI თიქეთი, Kanban-ისა და Gantt-ის სტატუს-ფილტრი.
  - 2026-12-18: ხმოვანი ასისტენტი (`4907e68`, `0f21ee9`), ორგ. ცოდნა და თიქეთის AI-ის მარშრუტიზაცია (`19a3ecf`, `eab0432`).

## 3. გადაწყვეტილებები
- **ფერები (`CLAUDE.md`):** იასამნისფერი, იისფერი და ინდიგო აკრძალულია ყველგან („User dislikes them strongly“). ნარინჯისფერი აქცენტად აკრძალულია. აქცენტი SEU-ს ყვითელი `#F2AE1F`, მეორადი ნავი `#021B50`. მუქი თემა: თითქმის შავი/გრაფიტი + ყვითელი.
- **ქართული ტექსტი სისტემურ ფონტზე არასდროს** (მფლობელის წესი): ყველა font stack-ში „Noto Sans Georgian“ (serif-ში „Noto Serif Georgian“), ყველა გვერდზე `ka-fallback.css`.
- **ფასიანი Helvetica ფონტები repo-ში განზრახ არ არის** (repo საჯაროა, `.gitignore`). ლოკალურად `uploads/`-ში იდება README-ში მითითებული სახელებით.
- **UX აუდიტი** (`28e7d10`): ნარინჯისფერი ნავით, ოხრით და teal-ით შეიცვალა; ტექსტი მინიმუმ 12px; ანიმაცია მხოლოდ `transform`-ით.
- **AI თიქეთების უფლებები:** ადმინისტრატორს სრული უფლება აქვს. მენეჯერს ადმინი უწერს, საიდან (ჩატი, ხმა, ზარი, თიქეთის დეტალი) და ვისთვის (ადამიანი, ჯგუფი, დეპარტამენტი) შეუძლია AI თიქეთის შექმნა. ყველა შესასვლელი ორივეს ამოწმებს.
- **დრაფტი და თიქეთი ცალკეა:** AI დრაფტები „დრაფტებში“ ხვდება, „პროექტები“ მხოლოდ დაგეგმილ ინიციატივებს ინახავს. „გათიქეთება“ დრაფტს „შესრულების მოლოდინში“ სტატუსით გადაიყვანს.
- **AI სცენარით მუშაობს:** რეალური მოდელი არ არის ჩართული. სტრატეგიის მონაცემები ნიმუშია, არა უნივერსიტეტის რეალური სტრატეგია (README).
- ხელით დახატული აიკონები Lucide-მ შეცვალა (`adc55de`).

## 4. ტექნიკური დეტალები
- **ჩატვირთვა:** `UTMS Dashboard.html` CSS/JSX ფაილებს `?v=N` cache-busting-ით სვამს; JSX ბრაუზერში Babel-ით კომპილირდება. ფაილები `window`-ზე აზიარებენ კომპონენტებს.
- **მთავარი ფაილები:** `utms-app.jsx` (routing, როლი, თემა), `utms-data.jsx` (ხალხი, სტატუსები, როლები, ამოცანები), `utms-views.jsx`, `utms-task-panels.jsx`, `utms-drafts.jsx`, `utms-messenger*.jsx`, `utms-ai*.jsx`, `utms-settings.jsx`, `utms-voice.jsx`, `utms-orgknow.jsx`, `utms.css` (~240 KB).
- **Deep link-ები:** `#/voice`, `#/ai`, `#/draftbox`, `#/settings/ai`, `#/settings/kb`, `#/settings/org`, `#/settings/org/units|people|strategy`.
- **სტატუსის გასაღებები:** `draft`, `pending`, `in_progress`, `pending_cr`, `pending_review`, `approved`, `suspended`. როლების რიგი: `ROLE_ORDER` (`utms-data.jsx`).
- **Tokens:** ღია თემა `--bg #EDEFF4`, `--ink #111A2E`, `--accent #F2AE1F`, `--accent-soft #FDF1D2`, `--accent-deep #855A00`; მუქი თემა `--bg #0C1120`, `--ink #EAEEF7`, `--accent #F4B326`. თემები და skin-ები: `utms-dark.css`, `utms-skins.css`.
- **ფონტები:** `ka-fallback.css` + `fonts/noto-sans-georgian.woff2`, `fonts/noto-serif-georgian.woff2` (მხოლოდ ქართული subset). `@font-face`-ის `font-family`-ში ერთი სახელი უნდა იყოს (`9522e62`-ის გასწორება).
- Lottie: `lottie/ai-robot.json` (AI ასისტენტის ანიმაცია). ლიცენზიები `LICENSES/`-შია.
- `7ab8360`: ვადის გარეშე თიქეთზე `new Date(null)` 1970 წელს აბრუნებდა („20467 days“ ვადაგადაცილება). ახლა წერია „ვადა არ არის“.

## 5. რა დარჩა
- ექსპორტისას ნაწილი ფაილი არ ჩამოიტვირთა (README): `uploads/` და `screenshots/audit/crops/`, `screenshots/audit/oct/` და სხვა სქრინშოტები. `UTMS UX Audit.html` და `UTMS Before-After.html` ბოლომდე არ ჩანს.
- `UTMS Dashboard (standalone).html` მხოლოდ `1b0d7d8`-შია შეცვლილი; შემდეგი ფუნქციები მასში არ არის.
- Backend, ავტორიზაცია და რეალური AI არ არის; ყველაფერი `localStorage`-შია. XLSX/DOCX/PDF ატვირთვა სიმულირებულია.
- Helvetica-ს ლიცენზია და ფაილები: Pages-ზე ტექსტი Noto-თი იხატება.
- React development build და ბრაუზერში Babel პროტოტიპისთვისაა; production-ისთვის build საჭირო იქნება.
- ClickUp-თან ინტეგრაცია ან მიგრაცია: უცნობია, კოდში არაფერია.
- ავტომატური ტესტები არ არის.
- Mondo-ს ბრენჩები (`mondo/voice-assistant`, `mondo/org-knowledge`) უკვე `main`-შია; მათი წაშლა ან შენარჩუნება უცნობია.

## 6. ტერმინები
UTMS — University Task Management System, უნივერსიტეტის ამოცანების მართვის სისტემა. SEU — უნივერსიტეტი, ვისთვისაც პროტოტიპი კეთდება. Bond — AI ასისტენტი მესენჯერში. AI თიქეთი — AI-ით (ჩატიდან, ხმიდან, ზარიდან) შექმნილი ამოცანა. დრაფტი — ჯერ დაუმტკიცებელი ამოცანა. გათიქეთება — დრაფტის თიქეთად გადაყვანა. CR (change request) — ცვლილების მოთხოვნა. KPI — მიზნის საზომი (base, target, current). Curator — ვერიფიკაცია და დამტკიცება. Stakeholder — მხოლოდ ნახვა და კომენტარი. AI Gateway — პარამეტრებში AI მოდელების/რეჟიმების განყოფილება. SSO — ერთიანი ავტორიზაცია. Kanban / Gantt — ამოცანების დაფა / დროის დიაგრამა. ორგ. ცოდნა — ერთეულების ფუნქციები, მოვალეობები და სტრატეგია, რომლითაც თიქეთის AI შემსრულებელს არჩევს.
