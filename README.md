# Seu — UTMS Dashboard

UTMS (University Task Management System) dashboard-ის პროტოტიპი — React 18 + in-browser Babel, build ნაბიჯის გარეშე.

## გაშვება

```bash
python3 -m http.server 8000
```

შემდეგ გახსენი <http://localhost:8000/> — `index.html` გადაგიყვანს `UTMS Dashboard.html`-ზე.
გვერდებს ინტერნეტი სჭირდება: React, Babel და lottie-web იტვირთება unpkg.com-დან.
`UTMS Dashboard (standalone).html` ერთი ფაილია და სერვერის გარეშეც იხსნება.

## გვერდები

| ფაილი | რა არის |
| --- | --- |
| `UTMS Dashboard.html` | მთავარი აპლიკაცია (იტვირთავს `utms-*.jsx` / `utms-*.css`) |
| `UTMS Dashboard (standalone).html` | იგივე, ერთ ფაილში შეკრული |
| `UTMS Deck.html`, `UTMS Deck v2.html`, `UTMS Deck v3.html` | პრეზენტაციები (`deck-stage.js`) |
| `UTMS UX Audit.html`, `UTMS Before-After.html` | UX აუდიტი და before/after შედარება (`doc-page.js`) |
| `direction-A-light.html`, `direction-B-nested.html`, `direction-C-dark-rail.html` | ვიზუალური მიმართულებები |
| `screenshots/*.html` | desktop / mobile ტესტ-ჩარჩოები |

## რა აკლია ექსპორტს

ექსპორტისას ნაწილი ფაილი არ ჩამოიტვირთა, ამიტომ რეპოში არ არის:

- `uploads/` — ატვირთული სურათები;
- `screenshots/audit/crops/`, `screenshots/audit/oct/` და სხვა რამდენიმე სქრინშოტი, რომლებსაც `UTMS UX Audit.html` და `UTMS Before-After.html` იყენებენ.

ამ ფაილების დამატების შემდეგ გვერდები სრულად გამოჩნდება.

### ფონტები

Helvetica Neue LT GEO და Helvetica World ფასიანი (Monotype / Linotype) ფონტებია, ამიტომ რეპოში განზრახ არ არის და `.gitignore`-შია. ლოკალურად ჩადე `uploads/`-ში ამ სახელებით: `HelveticaNeueLTGEO-45Light.otf`, `HelveticaNeueLTGEO-55Roman.ttf`, `HelveticaNeueLTGEO-75Bold.otf`, `HelveticaWorld-Regular.ttf`, `HelveticaWorld-Bold.ttf`. მათ გარეშე ქართული ტექსტი Noto Sans Georgian-ით (ან Noto Serif Georgian-ით) იხატება: `ka-fallback.css` + `fonts/`. ყველა font stack-ში ეს ფონტი უნდა ეწეროს, რომ ქართული ასოები სისტემურ ფონტზე არ გადავიდეს (მფლობელის წესი). ახალ გვერდს `<link rel="stylesheet" href="ka-fallback.css">` დაუმატე.

## ხმოვანი AI ასისტენტი (პროტოტიპი)

`utms-voice.jsx` + `utms-voice.css`: ხმოვანი საუბარი ბონდთან (Claude / Gemini / ჰიბრიდი), შეთანხმების ბარათი → თიქეთის AI ქმნის დრაფტს („დრაფტები“, წყარო „ხმოვანი საუბრიდან“). საუბარი სცენარით მიდის, რეალური მოდელი არ არის ჩართული. პარამეტრებში: AI Gateway › ხმოვანი რეჟიმები, „AI ცოდნა“, „ორგ. სტრუქტურა“ (ცვლილებები ინახება localStorage-ში).

პირდაპირი ბმულები: `#/voice`, `#/settings/ai`, `#/settings/kb`, `#/settings/org`, `#/draftbox`.

## ორგანიზაციის ცოდნა + თიქეთის AI (პროტოტიპი)

`utms-orgknow.jsx` + `utms-orgknow.css`: პარამეტრები › „ორგ. ცოდნა“ — ოთხი ჩანართი: სტრუქტურა, ერთეულების ფუნქციები, თანამშრომლების მოვალეობები, სტრატეგია და სამოქმედო გეგმა. ატვირთვა: CSV / JSON იკითხება რეალურად, XLSX / DOCX / PDF — სიმულირებული ამოღებით; გამოყენებამდე გადახედვა, ვერსიები აღდგენით, CSV შაბლონები. სტრატეგიის მონაცემები ნიმუშია, არა უნივერსიტეტის რეალური სტრატეგია. თიქეთის AI ამ ცოდნით AI დრაფტზე სთავაზობს შემსრულებელს მიზეზით (ფუნქცია / მოვალეობა), გადამისამართებას, ფორმულირებას, ვადას ღონისძიების ფარგლებში, მითითებებს და სტრატეგიულ კავშირს; თიქეთზე ჩანს „სტრატეგია“ და „რატომ ეს შემსრულებელი“, სიაში / Kanban-ში — ფილტრი სტრატეგიით. ყველაფერი localStorage-შია, რეალური მოდელი არ არის ჩართული.

პირდაპირი ბმულები: `#/settings/org/units`, `#/settings/org/people`, `#/settings/org/strategy`.

## დიზაინის წესები

იხ. `CLAUDE.md`: იასამნისფერი / იისფერი / ინდიგო ფერები აკრძალულია; აქცენტი — SEU-ს ყვითელი `#F2AE1F`, მეორადი — ნავი `#021B50`.
