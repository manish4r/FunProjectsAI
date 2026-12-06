# Fieldnotes — Raw Data to Review-Ready Analytics Copilot

A no-build browser application for inspecting business data, asking natural-language questions, and exporting an executive review brief. CSV analysis works offline after the page loads. SQLite files are opened locally with sql.js; its WebAssembly runtime is loaded from cdnjs when needed. Data is not uploaded to a server.

## Run it

From this directory, start a local static web server:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Open [http://localhost:8000](http://localhost:8000). The page starts with a deterministic 1,000-row SaaS subscription dataset. A real SQLite file may be uploaded with `.db`, `.sqlite`, or `.sqlite3` extension; the first user table is inspected.

## Features

- CSV and SQLite upload, inferred schema, missing-value checks, duplicate-ID checks, invalid-date checks, and IQR outlier counts.
- Click the date-irregularity and outlier health cards to inspect affected records, page through results, and review each field's IQR bounds.
- Plain-language query prompts generate constrained, read-only aggregate `SELECT` statements. The query is shown before/after execution for review.
- Bar, line, and scatter-style chart renderings, with IQR outlier callouts and a concise finding.
- Branded, print-ready PDF brief, plus an SVG chart export.
- Adjustable text size and light/dark themes, with preferences saved in the browser.
- Responsive interface; parsing, query execution, and reporting remain in the browser.

The question interface uses deterministic intent/field matching, not a hosted LLM. It currently supports counts and sum/average/min/max aggregates grouped by date or detected categories, plus a two-numeric-field scatter plot. Scatter plots show association, not causation. SQLite query errors receive one constrained retry, and unsafe statements are rejected. The PDF action opens the browser's print dialog; select "Save as PDF".

## Limitations

CSV files should have a header row and unique column names. SQLite inspection reads up to 50,000 rows from the first user table and requires the sql.js CDN to be reachable. For decision-making, verify inferred types, metric definitions, outliers, and generated queries with a data owner.
