# Org knowledge sample files (AIL-323)

Small test files for Settings › ორგ. ცოდნა (org knowledge). Upload each one on its own tab with the
"ატვირთვა" (Upload) button. Everything is read in the browser; nothing is sent to a server.

| Tab | Files | Expected preview on fresh sample data |
|---|---|---|
| სტრუქტურა (structure) | `utms-structure-sample.docx` / `.xlsx` / `.pdf` | added 1 (AI lab under Data Science), changed 0, removed 0 |
| ერთეულების ფუნქციები (unit functions) | `utms-units-sample.docx` / `.xlsx` / `.pdf` | added 1 (IT: online streaming and recording), changed 0, removed 0 |
| თანამშრომლების მოვალეობები (employee duties) | `utms-people-sample.docx` / `.xlsx` / `.pdf` | added 1 (K. Nozadze: survey results visualisation), changed 0, removed 0 |
| სტრატეგია და სამოქმედო გეგმა (strategy & action plan) | `utms-strategy-sample.docx` / `.xlsx` / `.pdf` | added 1 (action 3.1.3 cyber-security training), changed 0, removed 0 |

The `.docx` and `.pdf` files also have one plain paragraph; it shows as
"AI ცოდნაში დაემატება (ტექსტი) 1" (one AI-knowledge entry). The `.xlsx` files have only the table.

How files are read:
- Tables (Word table, Excel sheet, PDF table text) map to rows exactly like the CSV template; the header
  row can be English (`unit`, `duty`, …) or Georgian (`ერთეული`, `ფუნქცია`, …).
- Plain paragraphs become AI-knowledge entries. On a unit or person row upload, a numbered or bulleted
  list becomes that unit's functions or that person's duties.
- Damaged files, old `.doc`, tables with unknown columns and scanned PDFs without a text layer show an error.

The samples are built from the prototype's own sample data (not the real university strategy).
