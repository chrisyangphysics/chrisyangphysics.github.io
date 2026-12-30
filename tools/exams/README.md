# Exam calendar · 2027

The independent page is `exam-calendar.html`. Its only website dependencies are the local scripts, styles, logo and icon. The homepage link reads a small cached summary. The full timetable only loads on the calendar page. Browser storage contains selections and centre preferences. No registration or remote student record is involved.

## Rebuild

Use Python 3.11 or newer, an English date locale, curl, and the pinned packages. Run from the project root.

```sh
python -m pip install -r tools/exams/requirements.txt
python -B tools/exams/build.py --fetch --check
node --test tools/exam-calendar.test.mjs
```

The cache defaults to `~/.cache/utopia-exams-2027`. Set `EXAM_SOURCES` to a separate directory outside the website to inspect a new snapshot. The fetch step only downloads missing files. Leave PDFs, workbooks and HTML captures out of Git. Without `--check` the generator writes `exam-calendar-data.js`.

For a revision, follow each official landing page in `sources.json`, compare the issue date and revision on the original, and update the manifest URLs and checked date. Use a new external cache. Binary hashes guard against unexpected replacements at the same URLs. Review replacements before recording their SHA-256. HTML sources are checked by their parsed rows. Check counts, anomalies and changed dates against the published tables, then review and update the build expectations and tests. Keep the source identifier stable across version changes. Update the cache key on the data script in `exam-calendar.html`. Run the complete Node suite and check a real browser export before releasing.

## Schema 1

Each row is `[source, course, subject, code, paper, first, last, slot, minutes, page, componentKey]`. Dates are centre-local ISO dates. Last is inclusive for a window and empty for single dates. Minutes are zero when unavailable and negative for approximate durations. The source record carries board, series, region, version, status, document and any separate start-time link. A paper ID is `year/source/(componentKey or code)`. The optional key distinguishes multi-part vocational papers and AP topics. It never depends on sorting, dates or page numbers.

`ExamPlan.catalogue`, `ExamPlan.fromSaved`, `ExamPlan.schedule` and `ExamPlan.upcoming` resolve the selected IDs against the current revision. Unknown IDs are reported and excluded from exports. The public data and these pure functions can be consumed independently. Storage keys are `utopia.exams.v1` and `utopia.exams.next.v1`.

## Scope and checks

The first release uses 111 public documents and pages. It contains 5,991 paper, component and window records including 461 date ranges. Regional copies, separate series and late sittings have independent IDs. Subject counts are distinct labels within a board.

| Board | Subject labels | Dated entries | Windows | Total |
| --- | ---: | ---: | ---: | ---: |
| Cambridge | 95 | 2,420 | 200 | 2,620 |
| Pearson Edexcel | 158 | 1,201 | 209 | 1,410 |
| OxfordAQA | 27 | 215 | 6 | 221 |
| AQA UK | 56 | 376 | 36 | 412 |
| OCR | 80 | 564 | 10 | 574 |
| WJEC and Eduqas | 79 | 676 | 0 | 676 |
| AP | 39 | 78 | 0 | 78 |

- Cambridge covers June zones 1–6 and UK, March India, and March and May Checkpoint. Weekly component counts are compared to the index. School-set starts stay as date-only events. November 2027, IB and QCAA await public component schedules.
- Pearson uses official XLSX rows. R and non-R, IAL and UK courses are distinct. Repeated daily rows of one continuous window are collapsed. Exclude the undated T Level evidence submission and one duplicated summer BTEC row in the winter sheet. Keep local starts only where the published country table supports them. The January IAL UTC+3 rows disagree internally and remain session only. Supervision release times never produce a start.
- OxfordAQA November is provisional. Its October 25–30 transition week remains date-only pending a consistent time source. UK AQA, OCR and Pearson UK GCSE and GCE use their published clock rules. WJEC grids preserve the location and session on the actual table.
- AP regular and late tables include 39 subjects each. Local times use the College Board offset table for exam day. AP Networking is pilot only and has no confirmed duration. Business with Personal Finance uses its subject name pending a verified number.
- Calendar events without official start times use VALUE=DATE, an exclusive end date and a school-confirmation note. Known starts use UTC instants. No end time is inferred from an approximate duration. All exports share one selected projection, including selections outside the visible calendar month.
