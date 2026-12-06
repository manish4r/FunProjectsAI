(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
  const state = { name: "Subscription performance · Sample", rows: [], schema: [], engine: "csv", db: null, columnsExpanded: false, lastResult: null, qualityDetailRows: [], qualityDetailColumns: [], qualityDetailPage: 0 };
  const FONT_SIZES = ["normal", "large", "larger"];
  let fontSizeIndex = Math.max(0, FONT_SIZES.indexOf(localStorage.getItem("fieldnotes-font-size")));
  const demo = createDemoRows();

  function applyDisplaySettings(announce = false) {
    const fontSize = FONT_SIZES[fontSizeIndex];
    document.documentElement.dataset.fontSize = fontSize;
    localStorage.setItem("fieldnotes-font-size", fontSize);
    const decrease = $("#decrease-font"), increase = $("#increase-font");
    decrease.disabled = fontSizeIndex === 0;
    increase.disabled = fontSizeIndex === FONT_SIZES.length - 1;
    decrease.setAttribute("aria-label", decrease.disabled ? "Font size is at its standard setting" : "Decrease font size");
    increase.setAttribute("aria-label", increase.disabled ? "Font size is at its largest setting" : "Increase font size");
    decrease.title = decrease.getAttribute("aria-label");
    increase.title = increase.getAttribute("aria-label");
    if (announce) showToast(`Font size: ${fontSize === "normal" ? "standard" : fontSize}`);
  }

  function savedTheme() {
    const stored = localStorage.getItem("fieldnotes-theme");
    if (stored === "light" || stored === "dark") return stored;
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme, announce = false) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("fieldnotes-theme", theme);
    const isDark = theme === "dark", button = $("#theme-toggle");
    button.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    button.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
    $(".theme-icon", button).textContent = isDark ? "☀" : "◐";
    $('meta[name="theme-color"]').setAttribute("content", isDark ? "#171f1a" : "#f6f7f3");
    if (announce) showToast(isDark ? "Dark mode on" : "Light mode on");
  }

  function createDemoRows() {
    const plans = ["Starter", "Growth", "Business", "Enterprise"];
    const regions = ["North America", "Europe", "Asia Pacific", "Latin America"];
    const channels = ["Organic", "Paid search", "Partner", "Referral"];
    const rows = [];
    for (let i = 0; i < 1000; i++) {
      const month = i % 12;
      const plan = plans[(i * 7 + Math.floor(i / 11)) % plans.length];
      const planPrice = { Starter: 49, Growth: 129, Business: 299, Enterprise: 749 }[plan];
      const customerAge = 1 + ((i * 13 + Math.floor(i / 7)) % 48);
      const churned = (i * 17 + Math.floor(i / 8)) % 13 === 0;
      const drift = Math.floor(i / 12) % 4;
      rows.push({
        customer_id: `C-${String(i + 1).padStart(4, "0")}`,
        signup_date: new Date(Date.UTC(2025, month, 1 + ((i * 5) % 27))).toISOString().slice(0, 10),
        plan,
        region: regions[(i * 3 + Math.floor(i / 5)) % regions.length],
        acquisition_channel: channels[(i * 5 + Math.floor(i / 9)) % channels.length],
        monthly_revenue: churned ? 0 : planPrice + drift * 9 + ((i * 3) % 29),
        customer_age_months: customerAge,
        churned: churned ? 1 : 0,
        seats: 1 + ((i * 11) % (plan === "Enterprise" ? 65 : 18)),
        support_tickets: i % 47 === 0 ? 36 : (i * 7) % 9
      });
    }
    rows[17].region = "";
    rows[82].signup_date = "not-a-date";
    rows[128].monthly_revenue = "";
    rows[441].support_tickets = "";
    rows[699].monthly_revenue = 9999;
    return rows;
  }

  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const quoteIdentifier = (value) => `"${String(value).replace(/"/g, '""')}"`;
  const nonEmpty = (value) => value !== null && value !== undefined && String(value).trim() !== "";

  function parseCsv(text) {
    const table = [];
    let row = [], cell = "", quoted = false;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (quoted) {
        if (char === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (char === '"') quoted = false;
        else cell += char;
      } else if (char === '"' && cell.length === 0) quoted = true;
      else if (char === ",") { row.push(cell); cell = ""; }
      else if (char === "\n" || char === "\r") {
        if (char === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); cell = "";
        if (row.some(nonEmpty)) table.push(row);
        row = [];
      } else cell += char;
    }
    if (quoted) throw new Error("This CSV has an unclosed quoted field.");
    row.push(cell);
    if (row.some(nonEmpty)) table.push(row);
    if (table.length < 2) throw new Error("The CSV needs a header row and at least one data row.");
    const headers = table[0].map((header, index) => String(header || `column_${index + 1}`).trim());
    if (new Set(headers).size !== headers.length) throw new Error("Column names must be unique. Please rename duplicate headers and try again.");
    return table.slice(1).map((cells) => Object.fromEntries(headers.map((header, index) => [header, cells[index] ?? ""])));
  }

  function inferType(values) {
    const present = values.filter(nonEmpty);
    if (!present.length) return "empty";
    const numeric = present.filter((value) => Number.isFinite(Number(value))).length;
    const datePattern = /^(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}(?:[T\s].*)?|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})$/;
    const dates = present.filter((value) => datePattern.test(String(value).trim()) && !Number.isNaN(Date.parse(value))).length;
    if (dates / present.length >= 0.75) return "date";
    if (numeric / present.length >= 0.85) return "number";
    return "text";
  }

  function inspectRows() {
    if (!state.rows.length) return;
    const keys = state.schema.length ? state.schema.map((column) => column.name) : Object.keys(state.rows[0]);
    state.schema = keys.map((name) => {
      const values = state.rows.map((row) => row[name]);
      return { name, type: inferType(values), missing: values.filter((value) => !nonEmpty(value)).length, unique: new Set(values.filter(nonEmpty).map(String)).size };
    });
    renderHealth();
  }

  function getIdentifierColumn() {
    return state.schema.find((column) => /(?:^|[_\s-])id(?:$|[_\s-])|id$/i.test(column.name))?.name;
  }

  function renderHealth() {
    const rows = state.rows, columns = state.schema;
    const missing = columns.reduce((sum, column) => sum + column.missing, 0);
    const missingPct = rows.length && columns.length ? missing / (rows.length * columns.length) * 100 : 0;
    const key = getIdentifierColumn();
    const identifiers = key ? rows.map((row) => row[key]).filter(nonEmpty).map(String) : [];
    const duplicateCount = identifiers.length - new Set(identifiers).size;
    const dateIssues = getDateIssues();
    const badDates = dateIssues.length;
    const outlierCount = getOutlierDetails().length;
    const good = missingPct < 5 && duplicateCount === 0 && badDates === 0;
    $("#row-count").textContent = numberFormat.format(rows.length);
    $("#column-count").textContent = String(columns.length);
    $("#health-score").textContent = good ? "Good shape" : "Needs a look";
    $(".health-ring").textContent = good ? "✓" : "!";
    $(".health-ring").classList.toggle("warning-ring", !good);
    $("#quality-summary").textContent = good ? "No major issues detected" : "A few checks need attention";
    const cards = [
      { icon: "∅", value: `${missing > 0 && missingPct < 0.1 ? "<0.1" : numberFormat.format(missingPct)}%`, label: "Missing values", warning: missingPct >= 5 },
      { icon: "↻", value: numberFormat.format(duplicateCount), label: "Duplicate IDs", warning: duplicateCount > 0 },
      { icon: "◷", value: numberFormat.format(badDates), label: "Date irregularities", warning: badDates > 0, detail: "dates" },
      { icon: "⌁", value: numberFormat.format(outlierCount), label: "Potential outliers", warning: outlierCount > 0, detail: "outliers" }
    ];
    $("#quality-grid").innerHTML = cards.map((card) => {
      const tag = card.detail ? "button" : "div";
      const attributes = card.detail ? `type="button" data-quality="${card.detail}" aria-label="${card.label}: ${card.value}. View details"` : "";
      return `<${tag} class="quality-item ${card.warning ? "warning" : ""} ${card.detail ? "quality-item-action" : ""}" ${attributes}><span class="quality-icon">${card.icon}</span><div><strong>${card.value}</strong><small>${card.label}</small></div>${card.detail ? '<span class="quality-chevron" aria-hidden="true">›</span>' : ""}</${tag}>`;
    }).join("");
    const shown = state.columnsExpanded ? columns : columns.slice(0, 6);
    $("#schema-table").innerHTML = `<table><thead><tr><th>FIELD</th><th>TYPE</th><th>NON-EMPTY</th><th>UNIQUE</th></tr></thead><tbody>${shown.map((column) => `<tr><td>${escapeHtml(column.name)}</td><td><span class="type-pill">${escapeHtml(column.type)}</span></td><td>${numberFormat.format(rows.length - column.missing)} / ${numberFormat.format(rows.length)}</td><td>${numberFormat.format(column.unique)}</td></tr>`).join("")}</tbody></table>`;
    $("#schema-toggle").textContent = columns.length <= 6 ? `${columns.length} columns` : state.columnsExpanded ? "Show fewer ↑" : `View all ${columns.length} columns ↓`;
  }

  function findOutliers(values) {
    if (values.length < 4) return [];
    const sorted = [...values].sort((a, b) => a - b);
    const q1 = quantile(sorted, 0.25), q3 = quantile(sorted, 0.75), iqr = q3 - q1;
    if (iqr === 0) return [];
    return values.filter((value) => value < q1 - 1.5 * iqr || value > q3 + 1.5 * iqr);
  }
  function getDateIssues() {
    const dateColumns = state.schema.filter((column) => column.type === "date");
    const idColumn = getIdentifierColumn();
    return dateColumns.flatMap((column) => state.rows.flatMap((row, index) => {
      const value = row[column.name];
      if (!nonEmpty(value) || !Number.isNaN(Date.parse(value))) return [];
      return [{ record: nonEmpty(row[idColumn]) ? String(row[idColumn]) : `Record ${index + 1}`, field: column.name, value: String(value) }];
    }));
  }
  function getOutlierDetails() {
    const numericColumns = state.schema.filter((column) => column.type === "number");
    const idColumn = getIdentifierColumn();
    return numericColumns.flatMap((column) => {
      const values = state.rows.map((row, index) => ({ row, index, value: Number(row[column.name]) })).filter((item) => nonEmpty(item.row[column.name]) && Number.isFinite(item.value));
      if (values.length < 4) return [];
      const sorted = values.map((item) => item.value).sort((a, b) => a - b);
      const q1 = quantile(sorted, 0.25), q3 = quantile(sorted, 0.75), iqr = q3 - q1;
      if (iqr === 0) return [];
      const lower = q1 - 1.5 * iqr, upper = q3 + 1.5 * iqr;
      return values.filter((item) => item.value < lower || item.value > upper).map((item) => ({
        record: nonEmpty(item.row[idColumn]) ? String(item.row[idColumn]) : `Record ${item.index + 1}`,
        field: column.name,
        value: String(item.row[column.name]),
        lower: numberFormat.format(lower),
        upper: numberFormat.format(upper),
        direction: item.value < lower ? "Below lower bound" : "Above upper bound"
      }));
    });
  }

  function openQualityDetails(kind) {
    const isDates = kind === "dates";
    state.qualityDetailRows = isDates ? getDateIssues() : getOutlierDetails();
    state.qualityDetailColumns = isDates
      ? [["record", "Record"], ["field", "Date field"], ["value", "Value"]]
      : [["record", "Record"], ["field", "Numeric field"], ["value", "Value"], ["lower", "IQR lower"], ["upper", "IQR upper"], ["direction", "Outside"]];
    state.qualityDetailPage = 0;
    $("#quality-dialog-title").textContent = isDates ? "Date irregularities" : "Potential outliers";
    $("#quality-dialog-summary").textContent = isDates
      ? `${numberFormat.format(state.qualityDetailRows.length)} non-empty date value${state.qualityDetailRows.length === 1 ? "" : "s"} could not be parsed.`
      : `${numberFormat.format(state.qualityDetailRows.length)} numeric value${state.qualityDetailRows.length === 1 ? "" : "s"} fall outside the 1.5× IQR bounds for their column.`;
    renderQualityDetailsPage();
    $("#quality-dialog").showModal();
  }

  function renderQualityDetailsPage() {
    const pageSize = 50;
    const start = state.qualityDetailPage * pageSize;
    const pageRows = state.qualityDetailRows.slice(start, start + pageSize);
    const totalPages = Math.ceil(state.qualityDetailRows.length / pageSize);
    if (!state.qualityDetailRows.length) {
      $("#quality-detail").innerHTML = '<p class="quality-empty">No affected records were found in this dataset.</p>';
    } else {
      $("#quality-detail").innerHTML = `<div class="quality-detail-table"><table><thead><tr>${state.qualityDetailColumns.map(([, title]) => `<th>${escapeHtml(title)}</th>`).join("")}</tr></thead><tbody>${pageRows.map((row) => `<tr>${state.qualityDetailColumns.map(([key]) => `<td>${escapeHtml(row[key])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    }
    $("#quality-page-status").textContent = totalPages ? `Showing ${start + 1}–${Math.min(start + pageSize, state.qualityDetailRows.length)} of ${numberFormat.format(state.qualityDetailRows.length)}` : "No records";
    $("#quality-prev").disabled = state.qualityDetailPage === 0;
    $("#quality-next").disabled = state.qualityDetailPage >= totalPages - 1;
    $("#quality-pagination").hidden = totalPages <= 1;
  }
  function quantile(sorted, fraction) {
    const position = (sorted.length - 1) * fraction, lower = Math.floor(position), upper = Math.ceil(position);
    return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
  }

  function buildSampleQuery(question) {
    const lower = question.toLowerCase();
    const columns = state.schema.map((column) => column.name);
    const findColumn = (patterns, type) => state.schema.find((column) => column.type === type && patterns.test(column.name.toLowerCase()))?.name;
    const wantsScatter = /\bscatter|relationship|correlation|versus| vs\.?\b/.test(lower);
    let metric = findColumn(/revenue|mrr|sales|amount|price|value|profit|cost/, "number");
    if (wantsScatter) {
      const secondMetric = state.schema.find((column) => column.type === "number" && column.name !== metric && lower.includes(column.name.replace(/[_-]/g, " ").toLowerCase()));
      const yMetric = secondMetric || state.schema.find((column) => column.type === "number" && column.name !== metric && /age|seat|ticket|quantity|count|score/.test(column.name.toLowerCase()));
      if (!metric || !yMetric) throw new Error("A scatter plot needs two numeric fields. Try naming both, such as “revenue vs. customer age”.");
      return { sql: `SELECT ${quoteIdentifier(metric)} AS ${quoteIdentifier("x")}, ${quoteIdentifier(yMetric.name)} AS ${quoteIdentifier("y")}\nFROM ${quoteIdentifier("data")}\nWHERE NULLIF(TRIM(CAST(${quoteIdentifier(metric)} AS TEXT)), '') IS NOT NULL AND NULLIF(TRIM(CAST(${quoteIdentifier(yMetric.name)} AS TEXT)), '') IS NOT NULL\nLIMIT 200`, metric, xMetric: metric, yMetric: yMetric.name, group: null, aggregate: "SCATTER", count: false, chart: "scatter", question };
    }
    if (/\b(count|number of|how many|most customers|customer count)\b/.test(lower)) metric = null;
    if (!metric) metric = findColumn(/churn|ticket|seat|age|quantity/, "number") || state.schema.find((column) => column.type === "number")?.name;
    if (!metric && !/\b(count|number of|how many|customers)\b/.test(lower)) throw new Error("I couldn’t find a numeric measure in this dataset. Try asking for a count, or use one of the numeric fields.");
    const dateCol = state.schema.find((column) => column.type === "date")?.name;
    const wantsTrend = /\b(trend|over time|month by month|by month|per month|weekly|by year)\b/.test(lower);
    let group = wantsTrend && dateCol ? dateCol : null;
    if (!group && /\bplan|package|tier|product\b/.test(lower)) group = findColumn(/plan|package|tier|product/, "text");
    if (!group && /\bregion|country|geograph|location\b/.test(lower)) group = findColumn(/region|country|location|market/, "text");
    if (!group && /\bchannel|source|acquisition\b/.test(lower)) group = findColumn(/channel|source|acquisition/, "text");
    if (!group && /\bsegment|industry|category|by\s+\w+/.test(lower)) group = state.schema.find((column) => column.type === "text" && !/id|name|email/i.test(column.name))?.name;
    if (!group && wantsTrend && dateCol) group = dateCol;
    const count = /\b(count|number of|how many|customers)\b/.test(lower) && !/\baverage|avg|mean|sum|total revenue\b/.test(lower);
    const minimum = /\bmin(?:imum)?\b/.test(lower) || (!group && /\b(lowest|least|smallest)\b/.test(lower));
    const maximum = /\bmax(?:imum)?\b/.test(lower) || (!group && /\b(highest|most|top|largest)\b/.test(lower));
    const aggregate = count ? "COUNT(*)" : /\baverage|avg|mean\b/.test(lower) ? `AVG(${quoteIdentifier(metric)})` : maximum ? `MAX(${quoteIdentifier(metric)})` : minimum ? `MIN(${quoteIdentifier(metric)})` : `SUM(${quoteIdentifier(metric)})`;
    const alias = count ? "record_count" : aggregate.slice(0, aggregate.indexOf("(")).toLowerCase();
    const isDateGroup = group && state.schema.find((column) => column.name === group)?.type === "date";
    const groupExpr = isDateGroup ? `substr(CAST(${quoteIdentifier(group)} AS TEXT), 1, 7)` : quoteIdentifier(group || "");
    const groupAlias = isDateGroup ? "period" : group;
    let sql = `SELECT ${group ? `${groupExpr} AS ${quoteIdentifier(groupAlias)}, ` : ""}${aggregate} AS ${quoteIdentifier(alias)}\nFROM ${quoteIdentifier("data")}`;
    if (metric && !count) sql += `\nWHERE NULLIF(TRIM(CAST(${quoteIdentifier(metric)} AS TEXT)), '') IS NOT NULL AND CAST(${quoteIdentifier(metric)} AS REAL) = CAST(${quoteIdentifier(metric)} AS REAL)`;
    if (group) sql += `\nGROUP BY ${groupExpr}\nORDER BY ${quoteIdentifier(alias)} ${isDateGroup || /\b(lowest|least|minimum|smallest)\b/.test(lower) ? "ASC" : "DESC"}`;
    else sql += `\nLIMIT 1`;
    if (group && !isDateGroup) sql += "\nLIMIT 12";
    if (!columns.includes(group) && group) throw new Error("The requested grouping field was not found.");
    return { sql, metric, group, groupAlias, alias, aggregate, count, chart: wantsTrend ? "line" : "bar", question };
  }

  function makeInMemoryResult(query) {
    if (query.chart === "scatter") {
      return state.rows.filter((row) => nonEmpty(row[query.xMetric]) && nonEmpty(row[query.yMetric]) && Number.isFinite(Number(row[query.xMetric])) && Number.isFinite(Number(row[query.yMetric]))).slice(0, 200).map((row, index) => ({ label: `Record ${index + 1}`, x: Number(row[query.xMetric]), y: Number(row[query.yMetric]), value: Number(row[query.yMetric]) }));
    }
    const usable = state.rows.filter((row) => query.count || (nonEmpty(row[query.metric]) && Number.isFinite(Number(row[query.metric]))));
    const groups = new Map();
    if (!query.group) groups.set("Total", usable);
    else usable.forEach((row) => {
      const value = row[query.group];
      if (!nonEmpty(value)) return;
      const isDate = state.schema.find((column) => column.name === query.group)?.type === "date";
      if (isDate && Number.isNaN(Date.parse(value))) return;
      const key = isDate ? String(value).slice(0, 7) : String(value);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    });
    return [...groups].map(([label, items]) => {
      let value;
      if (query.count) value = items.length;
      else {
        const values = items.map((row) => Number(row[query.metric])).filter(Number.isFinite);
        if (query.aggregate.startsWith("AVG")) value = values.reduce((a, b) => a + b, 0) / (values.length || 1);
        else if (query.aggregate.startsWith("MAX")) value = Math.max(...values);
        else if (query.aggregate.startsWith("MIN")) value = Math.min(...values);
        else value = values.reduce((a, b) => a + b, 0);
      }
      return { label, value };
    }).sort((a, b) => query.group && state.schema.find((column) => column.name === query.group)?.type === "date" ? a.label.localeCompare(b.label) : b.value - a.value).slice(0, 12);
  }

  async function runQuestion(question, corrected = false) {
    if (!question.trim()) return;
    $("#ask-button").disabled = true;
    $("#ask-button").innerHTML = "Working…";
    try {
      let query, result;
      if (state.engine === "sqlite") {
        query = buildSqliteQuery(question);
        try { result = runSqliteQuery(query); }
        catch (error) {
          if (!corrected) {
            const retry = buildSqliteQuery(question, true);
            result = runSqliteQuery(retry);
            query = retry;
            corrected = true;
          } else throw error;
        }
      } else {
        query = buildSampleQuery(question);
        result = makeInMemoryResult(query);
      }
      if (!result.length) throw new Error("The query returned no results. Check for missing values or try a broader question.");
      state.lastResult = { query, result, question };
      renderResult(state.lastResult, corrected);
    } catch (error) {
      showToast(error.message || "That question could not be analyzed.");
    } finally {
      $("#ask-button").disabled = false;
      $("#ask-button").innerHTML = 'Explore <span>→</span>';
    }
  }

  function buildSqliteQuery(question, fallback = false) {
    const schema = state.schema;
    const lower = question.toLowerCase();
    const numeric = schema.filter((column) => column.type === "number");
    const text = schema.filter((column) => column.type === "text");
    const dates = schema.filter((column) => column.type === "date");
    const wantsScatter = /\bscatter|relationship|correlation|versus| vs\.?\b/.test(lower);
    const metric = numeric.find((column) => /revenue|mrr|sales|amount|price|value|profit|cost/.test(column.name.toLowerCase())) || numeric[0];
    if (wantsScatter) {
      const secondMetric = numeric.find((column) => column.name !== metric?.name && lower.includes(column.name.replace(/[_-]/g, " ").toLowerCase()));
      const yMetric = secondMetric || numeric.find((column) => column.name !== metric?.name && /age|seat|ticket|quantity|count|score/.test(column.name.toLowerCase()));
      if (!metric || !yMetric) throw new Error("A scatter plot needs two numeric fields. Try naming both, such as “revenue vs. customer age”.");
      return { sql: `SELECT ${quoteIdentifier(metric.name)} AS ${quoteIdentifier("x")}, ${quoteIdentifier(yMetric.name)} AS ${quoteIdentifier("y")}\nFROM ${quoteIdentifier(state.tableName)}\nWHERE NULLIF(TRIM(CAST(${quoteIdentifier(metric.name)} AS TEXT)), '') IS NOT NULL AND NULLIF(TRIM(CAST(${quoteIdentifier(yMetric.name)} AS TEXT)), '') IS NOT NULL\nLIMIT 200`, metric: metric.name, xMetric: metric.name, yMetric: yMetric.name, group: null, aggregate: "SCATTER", count: false, chart: "scatter", question };
    }
    if (!metric && !/\b(count|number of|how many|customers)\b/.test(lower)) throw new Error("No numeric measure was detected. Try asking how many records you have.");
    const count = /\b(count|number of|how many|customers)\b/.test(lower) && !/\baverage|avg|mean|sum|total revenue\b/.test(lower);
    const group = /\b(trend|over time|month by month|by month|per month)\b/.test(lower) && dates.length ? dates[0] : text.find((column) => /\bplan|package|tier|product\b/.test(lower) && /plan|package|tier|product/.test(column.name.toLowerCase())) || text.find((column) => /\bregion|country|location\b/.test(lower) && /region|country|location|market/.test(column.name.toLowerCase())) || text.find((column) => /\bchannel|source\b/.test(lower) && /channel|source/.test(column.name.toLowerCase())) || (/\b(by|per|each)\b/.test(lower) && !fallback ? text.find((column) => !/id|name|email/i.test(column.name)) : null);
    const minimum = /\bmin(?:imum)?\b/.test(lower) || (!group && /\b(lowest|least|smallest)\b/.test(lower));
    const maximum = /\bmax(?:imum)?\b/.test(lower) || (!group && /\b(highest|most|top|largest)\b/.test(lower));
    const agg = count ? "COUNT(*)" : /\baverage|avg|mean\b/.test(lower) ? `AVG(CAST(${quoteIdentifier(metric.name)} AS REAL))` : maximum ? `MAX(CAST(${quoteIdentifier(metric.name)} AS REAL))` : minimum ? `MIN(CAST(${quoteIdentifier(metric.name)} AS REAL))` : `SUM(CAST(${quoteIdentifier(metric.name)} AS REAL))`;
    const alias = count ? "record_count" : agg.slice(0, agg.indexOf("(")).toLowerCase();
    const dateGroup = group && group.type === "date";
    const groupExpr = dateGroup ? `substr(CAST(${quoteIdentifier(group.name)} AS TEXT),1,7)` : group ? quoteIdentifier(group.name) : null;
    let sql = `SELECT ${group ? `${groupExpr} AS ${quoteIdentifier(dateGroup ? "period" : group.name)}, ` : ""}${agg} AS ${quoteIdentifier(alias)}\nFROM ${quoteIdentifier(state.tableName)}`;
    if (!count) sql += `\nWHERE NULLIF(TRIM(CAST(${quoteIdentifier(metric.name)} AS TEXT)), '') IS NOT NULL`;
    if (group) sql += `\nGROUP BY ${groupExpr}\nORDER BY ${quoteIdentifier(alias)} ${dateGroup || /\b(lowest|least|minimum|smallest)\b/.test(lower) ? "ASC" : "DESC"}\nLIMIT 12`;
    else sql += "\nLIMIT 1";
    return { sql, metric: metric?.name, group: group?.name, groupAlias: dateGroup ? "period" : group?.name, alias, aggregate: agg, count, chart: dateGroup ? "line" : "bar", question };
  }

  function runSqliteQuery(query) {
    if (!/^\s*SELECT\b/i.test(query.sql) || /;\s*\S/.test(query.sql) || /\b(?:INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|ATTACH|DETACH|PRAGMA|REPLACE)\b/i.test(query.sql)) throw new Error("Only read-only SELECT queries are allowed.");
    const result = state.db.exec(query.sql);
    if (!result.length) return [];
    if (query.chart === "scatter") return result[0].values.map((row, index) => ({ label: `Record ${index + 1}`, x: Number(row[0]), y: Number(row[1]), value: Number(row[1]) })).filter((row) => Number.isFinite(row.x) && Number.isFinite(row.y));
    const [labelKey, valueKey] = result[0].columns;
    return result[0].values.map((row) => ({ label: labelKey ? String(row[0] ?? "Unknown") : "Total", value: Number(row[labelKey ? 1 : 0]) || 0 }));
  }

  function renderResult({ query, result, question }, corrected) {
    const typeLabel = query.chart === "scatter" ? "Relationship" : query.aggregate?.startsWith("AVG") ? "Average" : query.aggregate?.startsWith("MAX") ? "Highest" : query.aggregate?.startsWith("MIN") ? "Lowest" : query.count ? "Count" : "Total";
    const metricName = query.count ? "records" : (query.metric || "value").replace(/[_-]/g, " ");
    const total = result.reduce((sum, item) => sum + item.value, 0);
    const largest = result.reduce((a, b) => a.value >= b.value ? a : b);
    const outliers = findOutliers(result.map((item) => item.value));
    $("#result-title").textContent = query.chart === "scatter" ? `${query.xMetric.replace(/[_-]/g, " ")} vs. ${query.yMetric.replace(/[_-]/g, " ")}` : query.group ? `${typeLabel} ${metricName} by ${(query.groupAlias || query.group).replace(/[_-]/g, " ")}` : `${typeLabel} ${metricName}`;
    $("#result-status").textContent = corrected ? "SELF-CORRECTED" : "QUERY COMPLETE";
    $("#chart-title").textContent = query.chart === "scatter" ? `${query.xMetric.replace(/[_-]/g, " ")} vs. ${query.yMetric.replace(/[_-]/g, " ")}` : query.group ? `${typeLabel} ${metricName} by ${(query.groupAlias || query.group).replace(/[_-]/g, " ")}` : `${typeLabel} ${metricName}`;
    $("#chart-subtitle").textContent = `${numberFormat.format(result.length)} result groups · ${numberFormat.format(state.rows.length)} source records`;
    $("#sql-output").textContent = query.sql;
    const rankDescription = /\b(lowest|least|minimum|smallest)\b/.test(question.toLowerCase()) ? "The lowest" : "The leading";
    const labelDescription = query.chart === "scatter" ? `Showing ${result.length} records across ` : query.group ? `${rankDescription} ${query.groupAlias || query.group} is ` : "The analyzed result is ";
    const metricFormat = (value) => query.metric && /revenue|mrr|sales|amount|price|profit/i.test(query.metric) ? `$${numberFormat.format(value)}` : numberFormat.format(value);
    $("#insight-copy").innerHTML = query.chart === "scatter" ? `<p>${escapeHtml(labelDescription)}<strong>${escapeHtml(query.xMetric.replace(/[_-]/g, " "))}</strong> and <strong>${escapeHtml(query.yMetric.replace(/[_-]/g, " "))}</strong>.</p><p>Each point represents one source record. This chart shows association only, not causation.</p>` : `<p>${escapeHtml(labelDescription)}<strong>${escapeHtml(largest.label)}</strong>, at <strong>${escapeHtml(metricFormat(largest.value))}</strong>${query.group ? ` (${escapeHtml(typeLabel.toLowerCase())} ${escapeHtml(metricName)})` : ""}.</p><p>${query.group ? `Across ${result.length} groups, the combined ${escapeHtml(metricName)} is <strong>${escapeHtml(metricFormat(total))}</strong>.` : `Based on ${numberFormat.format(state.rows.length)} records in the current dataset.`}</p>`;
    $("#outlier-copy").textContent = outliers.length ? `${outliers.length} unusual result${outliers.length === 1 ? "" : "s"} by the 1.5× IQR rule. Check source records before drawing conclusions.` : "No statistical outliers in these results using the 1.5× IQR rule.";
    const compareGroup = /\b(lowest|least|minimum|smallest)\b/.test(question.toLowerCase()) ? "highest" : "lowest";
    $("#recommendation").innerHTML = `<strong>A GOOD NEXT STEP</strong>${query.group ? `Compare <b>${escapeHtml(largest.label)}</b> with the ${compareGroup} group and check how the result changes over time.` : "Break this measure down by a relevant segment to see what is driving it."}`;
    renderChart(result, query.chart, outliers);
    $("#updated-label").textContent = `${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} · ${corrected ? "recovered and checked" : "analysis updated"}`;
  }

  function renderChart(data, chartType, outliers) {
    const wrap = $("#chart-wrap"), width = 660, height = 250, left = 51, right = 18, top = 14, bottom = 38;
    const plotWidth = width - left - right, plotHeight = height - top - bottom;
    if (chartType === "scatter") {
      const xs = data.map((item) => item.x), ys = data.map((item) => item.y);
      const xMin = Math.min(...xs), xMax = Math.max(...xs) || 1, yMin = Math.min(0, ...ys), yMax = Math.max(...ys) || 1;
      const xRange = xMax - xMin || 1, yRange = yMax - yMin || 1;
      const marks = Array.from({ length: 4 }, (_, index) => {
        const yy = top + plotHeight * index / 3, value = yMax * (3 - index) / 3;
        return `<line class="chart-grid" x1="${left}" y1="${yy}" x2="${width - right}" y2="${yy}"/><text class="chart-axis" x="${left - 8}" y="${yy + 3}" text-anchor="end">${formatAxis(value)}</text>`;
      }).join("");
      const points = data.map((item) => {
        const x = left + ((item.x - xMin) / xRange) * plotWidth;
        const yy = top + plotHeight - ((item.y - yMin) / yRange) * plotHeight;
        return `<circle class="chart-point ${outliers.includes(item.value) ? "outlier" : ""}" cx="${x}" cy="${yy}" r="3"><title>${escapeHtml(item.label)}: ${numberFormat.format(item.x)}, ${numberFormat.format(item.y)}</title></circle>`;
      }).join("");
      wrap.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Scatter plot with ${data.length} records">${marks}${points}<text class="chart-axis" x="${left + plotWidth / 2}" y="${height - 5}" text-anchor="middle">${escapeHtml(state.lastResult?.query.xMetric || "x")}</text><text class="chart-axis" transform="translate(13 ${top + plotHeight / 2}) rotate(-90)" text-anchor="middle">${escapeHtml(state.lastResult?.query.yMetric || "y")}</text></svg>`;
      $("#chart-legend").innerHTML = `<span>● &nbsp;Each dot is one record</span><span style="float:right">Outliers highlighted in amber</span>`;
      return;
    }
    const values = data.map((item) => item.value);
    if (!values.length) { wrap.innerHTML = "<p>No data to plot.</p>"; return; }
    const max = Math.max(...values) || 1, min = Math.min(0, ...values), range = max - min || 1;
    const y = (value) => top + plotHeight - ((value - min) / range) * plotHeight;
    const marks = Array.from({ length: 4 }, (_, index) => {
      const value = max * (3 - index) / 3;
      const yy = top + plotHeight * index / 3;
      return `<line class="chart-grid" x1="${left}" y1="${yy}" x2="${width - right}" y2="${yy}"/><text class="chart-axis" x="${left - 8}" y="${yy + 3}" text-anchor="end">${formatAxis(value)}</text>`;
    }).join("");
    const step = plotWidth / data.length, outlierValues = new Set(outliers);
    const points = data.map((item, index) => ({ ...item, x: left + (index + .5) * step, y: y(item.value) }));
    let shapes;
    if (chartType === "line") {
      shapes = `<polyline class="chart-line" points="${points.map((point) => `${point.x},${point.y}`).join(" ")}"/>${points.map((point) => `<circle class="chart-dot ${outlierValues.has(point.value) ? "outlier" : ""}" cx="${point.x}" cy="${point.y}" r="3.5"><title>${escapeHtml(point.label)}: ${numberFormat.format(point.value)}</title></circle>`).join("")}`;
    } else if (chartType === "scatter") {
      const jittered = points.map((point, index) => ({ ...point, x: left + (index / Math.max(points.length - 1, 1)) * plotWidth, y: y(point.value) }));
      shapes = jittered.map((point) => `<circle class="chart-point ${outlierValues.has(point.value) ? "outlier" : ""}" cx="${point.x}" cy="${point.y}" r="4"><title>${escapeHtml(point.label)}: ${numberFormat.format(point.value)}</title></circle>`).join("");
    } else {
      const barWidth = Math.max(5, Math.min(28, step * .56));
      shapes = points.map((point, index) => `<rect class="chart-bar ${index === 0 ? "alt" : ""}" x="${point.x - barWidth / 2}" y="${point.y}" width="${barWidth}" height="${Math.max(1, top + plotHeight - point.y)}" rx="3"><title>${escapeHtml(point.label)}: ${numberFormat.format(point.value)}</title></rect>`).join("");
    }
    const skip = Math.max(1, Math.ceil(data.length / 7));
    const labels = points.map((point, index) => index % skip === 0 || index === points.length - 1 ? `<text class="chart-axis" x="${point.x}" y="${height - 12}" text-anchor="middle">${escapeHtml(point.label.length > 12 ? point.label.slice(0, 11) + "…" : point.label)}</text>` : "").join("");
    wrap.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${chartType} chart showing ${data.length} result groups">${marks}${shapes}${labels}</svg>`;
    $("#chart-legend").innerHTML = `<span>● &nbsp;${chartType === "line" ? "Monthly trend" : chartType === "scatter" ? "Relationship points" : "Result value"}</span><span style="float:right">Outliers highlighted in amber</span>`;
  }
  function formatAxis(value) { return Math.abs(value) >= 1000 ? `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k` : numberFormat.format(value); }

  async function loadFile(file) {
    const bytes = await file.arrayBuffer();
    if (/\.(db|sqlite|sqlite3)$/i.test(file.name)) {
      if (!window.initSqlJs) throw new Error("SQLite support could not load. Check your internet connection and try again, or upload a CSV instead.");
      const SQL = await window.initSqlJs({ locateFile: (name) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${name}` });
      const db = new SQL.Database(new Uint8Array(bytes));
      const tables = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name");
      if (!tables.length || !tables[0].values.length) throw new Error("This SQLite file does not contain a readable table.");
      const tableName = tables[0].values[0][0];
      const safeTable = quoteIdentifier(tableName);
      const records = db.exec(`SELECT * FROM ${safeTable} LIMIT 50000`);
      if (!records.length || !records[0].values.length) throw new Error(`The "${tableName}" table has no records to analyze.`);
      const info = db.exec(`PRAGMA table_info(${safeTable})`);
      const schema = records[0].columns.map((name, index) => {
        const declared = info[0]?.values[index]?.[2]?.toLowerCase() || "";
        const values = records[0].values.map((record) => record[index]);
        const type = /int|real|numeric|decimal|float|double/.test(declared) ? "number" : /date|time/.test(declared) ? "date" : inferType(values);
        return { name, type };
      });
      state.db = db; state.rows = records[0].values.map((record) => Object.fromEntries(records[0].columns.map((name, index) => [name, record[index]])));
      state.schema = schema; state.engine = "sqlite"; state.tableName = tableName;
    } else {
      const text = new TextDecoder().decode(bytes);
      state.rows = parseCsv(text);
      state.schema = [];
      state.engine = "csv";
      if (state.db) { state.db.close(); state.db = null; }
      inspectRows();
    }
    if (state.engine === "sqlite") inspectRows();
    state.lastResult = null;
    state.name = file.name;
    $("#dataset-name").textContent = file.name;
    $("#data-status").textContent = `Local file · ${numberFormat.format(state.rows.length)} rows`;
    $("#result-status").textContent = "DATASET LOADED";
    $("#result-title").textContent = "Ask a question to get started.";
    $("#chart-title").textContent = "Ask a question to get started";
    $("#chart-subtitle").textContent = `${numberFormat.format(state.rows.length)} records · ${state.schema.length} columns`;
    $("#chart-wrap").innerHTML = '<div class="chart-empty">Run an analysis to create a chart for this dataset.</div>';
    $("#chart-legend").innerHTML = "";
    $("#insight-copy").innerHTML = "<p>Your file is loaded and inspected. Ask a question above to create a chart and findings.</p>";
    $("#outlier-copy").textContent = "Statistical callouts will appear with your analysis.";
    $("#recommendation").innerHTML = "";
    $("#sql-output").textContent = "-- Your validated read-only query will appear here.";
    showToast(`Loaded ${file.name}`);
  }

  function exportPdf() {
    const analysis = state.lastResult;
    const quality = [...document.querySelectorAll(".quality-item")].map((item) => ({
      label: item.querySelector("small").textContent,
      value: item.querySelector("strong").textContent
    }));
    const qualityCards = quality.map(({ label, value }) => `<div class="quality-card"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join("");
    const insight = analysis ? escapeHtml($("#insight-copy").innerText).replace(/\n/g, "<br>") : "Ask a question in Fieldnotes to add a finding and chart to this brief.";
    const chart = analysis ? $("#chart-wrap").innerHTML : "";
    const query = analysis ? `<section class="section"><div class="section-heading"><span class="section-index">04</span><div><h2>Query for review</h2><p>Generated as read-only SQL from your question.</p></div></div><pre class="query">${escapeHtml(analysis.query.sql)}</pre></section>` : "";
    const report = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#f6f7f3">
    <title>Fieldnotes · Analytics review brief</title>
    <style>
      *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
      @page{size:A4;margin:13mm}
      body{margin:0;background:#eef2ec;color:#26382d;font:14px/1.55 "DM Sans",Arial,sans-serif}
      .report{max-width:960px;margin:28px auto;background:#fff;box-shadow:0 12px 40px #20352a18}
      .cover{position:relative;overflow:hidden;padding:38px 44px 32px;background:#21372f;color:#f4f4ed}
      .brandline{display:flex;align-items:center;gap:9px;color:#dbe6da;font:700 12px Manrope,Arial,sans-serif;letter-spacing:.3px}
      .brandmark{width:26px;height:26px;display:grid;place-items:center;border:1px solid #809a83;border-radius:8px;color:#e3eadc;font:italic 700 17px Georgia,serif}
      .eyebrow{margin-top:37px;color:#b9cbb9;font-size:9px;font-weight:700;letter-spacing:1.6px}
      h1{max-width:600px;margin:9px 0 8px;font:800 36px/1.1 Manrope,Arial,sans-serif;letter-spacing:-1.5px}
      .cover-subtitle{max-width:560px;margin:0;color:#c4d0c5;font-size:12px}
      .cover-meta{display:flex;flex-wrap:wrap;gap:8px 24px;margin-top:24px;padding-top:15px;border-top:1px solid #53675a;color:#d8e1d8;font-size:10px}
      .cover-meta b{color:#a7bea9;font-size:8px;letter-spacing:.8px}
      .cover-meta span{display:grid;gap:3px}
      .report-body{padding:30px 44px 36px}
      .quality-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin:0 0 27px}
      .quality-card{display:flex;flex-direction:column;gap:7px;padding:12px;border:1px solid #e1e8df;border-radius:7px;background:#f5f8f3}
      .quality-card span{color:#6e7c71;font-size:9px}
      .quality-card strong{color:#315d42;font:700 18px Manrope,Arial,sans-serif}
      .section{margin-top:25px;break-inside:avoid}
      .section-heading{display:flex;align-items:center;gap:10px;margin-bottom:12px}
      .section-index{width:25px;height:25px;display:grid;place-items:center;border-radius:7px;background:#e8f0e7;color:#41694a;font-size:9px;font-weight:700}
      h2{margin:0;color:#26382d;font:700 17px Manrope,Arial,sans-serif;letter-spacing:-.3px}
      .section-heading p{margin:3px 0 0;color:#7a877d;font-size:10px}
      .finding{padding:15px 17px;border-left:3px solid #729477;border-radius:0 7px 7px 0;background:#f2f6f0;color:#3e5144;font-size:12px}
      .question{margin:0;padding:13px 15px;border:1px solid #e3e9e1;border-radius:7px;background:#fbfcfa;color:#43564a;font-size:12px}
      .chart-panel{padding:14px 13px 8px;border:1px solid #e3e9e1;border-radius:8px;background:#fff}
      .chart-title{margin:0 0 4px;color:#26382d;font-size:12px;font-weight:700}
      .chart-subtitle{margin:0;color:#829087;font-size:9px}
      .chart-panel svg{display:block;width:100%;height:auto;max-height:320px;margin-top:6px}
      .chart-grid{stroke:#edf0eb;stroke-width:1}
      .chart-axis{fill:#89958d;font:9px Arial,sans-serif}
      .chart-bar{fill:#789978}
      .chart-bar.alt{fill:#dfad79}
      .chart-line{fill:none;stroke:#4d7759;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}
      .chart-dot{fill:#fff;stroke:#4d7759;stroke-width:2}
      .chart-point{fill:#739477;opacity:.82}
      .chart-point.outlier,.chart-dot.outlier{fill:#d28d59}
      .query{margin:0;padding:15px;border:1px solid #e1e8df;border-radius:7px;background:#f6f8f5;color:#42634a;font:10px/1.6 Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere}
      .review-note{margin-top:28px;padding:12px 14px;border:1px solid #e8dfcd;border-radius:7px;background:#faf6ed;color:#756348;font-size:10px}
      .report-footer{display:flex;justify-content:space-between;gap:10px;margin-top:24px;padding-top:11px;border-top:1px solid #e8ece6;color:#89958c;font-size:8px;letter-spacing:.5px}
      @media(max-width:640px){.report{margin:0}.cover{padding:28px 22px}.eyebrow{margin-top:24px}h1{font-size:30px}.report-body{padding:24px 20px}.quality-grid{grid-template-columns:repeat(2,1fr)}}
      @media print{body{background:#fff}.report{max-width:none;margin:0;box-shadow:none}.cover{break-inside:avoid}.section{break-inside:avoid}.chart-panel{break-inside:avoid}.review-note{break-inside:avoid}}
    </style>
  </head>
  <body>
    <article class="report">
      <header class="cover">
        <div class="brandline"><span class="brandmark">f.</span> fieldnotes.ai</div>
        <div class="eyebrow">BUSINESS ANALYSIS · REVIEW BRIEF</div>
        <h1>Make the numbers make sense.</h1>
        <p class="cover-subtitle">A concise, evidence-led view of your dataset and the question you explored.</p>
        <div class="cover-meta">
          <span><b>DATASET</b>${escapeHtml(state.name)}</span>
          <span><b>GENERATED</b>${escapeHtml(new Date().toLocaleString())}</span>
          <span><b>RECORDS</b>${numberFormat.format(state.rows.length)}</span>
          <span><b>COLUMNS</b>${state.schema.length}</span>
        </div>
      </header>
      <div class="report-body">
        <section class="quality-grid" aria-label="Data quality summary">${qualityCards}</section>
        <section class="section">
          <div class="section-heading"><span class="section-index">01</span><div><h2>Executive summary</h2><p>The clearest signal from this analysis.</p></div></div>
          <div class="finding">${insight}</div>
        </section>
        ${analysis ? `<section class="section"><div class="section-heading"><span class="section-index">02</span><div><h2>Business question</h2><p>The question reviewed against the current dataset.</p></div></div><p class="question">${escapeHtml(analysis.question)}</p></section><section class="section"><div class="section-heading"><span class="section-index">03</span><div><h2>Visualization</h2><p>${escapeHtml($("#chart-subtitle").textContent)}</p></div></div><div class="chart-panel"><p class="chart-title">${escapeHtml($("#chart-title").textContent)}</p><p class="chart-subtitle">Outliers are highlighted in amber.</p>${chart}</div></section>` : ""}
        ${query}
        <aside class="review-note"><b>Review note</b><br>Validate metric definitions and unusual values with the data owner before making business decisions. The findings are exploratory and do not establish causation.</aside>
        <footer class="report-footer"><span>FIELDNOTES · ANALYSIS WITH CONTEXT</span><span>Prepared locally in your browser</span></footer>
      </div>
    </article>
    <script>window.addEventListener("load",()=>requestAnimationFrame(()=>setTimeout(()=>window.print(),500)),{once:true})</script>
  </body>
</html>`;
    const printWindow = window.open("", "_blank");
    if (!printWindow) { showToast("Allow pop-ups to open the print-ready report."); return; }
    printWindow.document.open();
    printWindow.document.write(report);
    printWindow.document.close();
  }

  function downloadBlob(content, filename, type) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([content], { type }));
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
  }
  function showToast(message) {
    const toast = $("#toast"); toast.textContent = message; toast.classList.add("show");
    clearTimeout(showToast.timeout); showToast.timeout = setTimeout(() => toast.classList.remove("show"), 2800);
  }

  $("#file-input").addEventListener("change", async (event) => {
    const file = event.target.files?.[0]; if (!file) return;
    try { await loadFile(file); }
    catch (error) { showToast(error.message || "Could not read this file."); }
    event.target.value = "";
  });
  $("#question-form").addEventListener("submit", (event) => { event.preventDefault(); runQuestion($("#question-input").value); });
  document.querySelectorAll(".prompt-chip").forEach((button) => button.addEventListener("click", () => { $("#question-input").value = button.textContent; runQuestion(button.textContent); }));
  $("#schema-toggle").addEventListener("click", () => { state.columnsExpanded = !state.columnsExpanded; renderHealth(); });
  $("#quality-grid").addEventListener("click", (event) => {
    const card = event.target.closest("[data-quality]");
    if (card) openQualityDetails(card.dataset.quality);
  });
  $("#quality-dialog-close").addEventListener("click", () => $("#quality-dialog").close());
  $("#quality-prev").addEventListener("click", () => {
    if (state.qualityDetailPage > 0) { state.qualityDetailPage--; renderQualityDetailsPage(); }
  });
  $("#quality-next").addEventListener("click", () => {
    if ((state.qualityDetailPage + 1) * 50 < state.qualityDetailRows.length) { state.qualityDetailPage++; renderQualityDetailsPage(); }
  });
  $("#export-pdf").addEventListener("click", exportPdf);
  $("#decrease-font").addEventListener("click", () => {
    if (fontSizeIndex > 0) { fontSizeIndex--; applyDisplaySettings(true); }
  });
  $("#increase-font").addEventListener("click", () => {
    if (fontSizeIndex < FONT_SIZES.length - 1) { fontSizeIndex++; applyDisplaySettings(true); }
  });
  $("#theme-toggle").addEventListener("click", () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true));
  $("#copy-sql").addEventListener("click", async () => { try { await navigator.clipboard.writeText($("#sql-output").textContent); showToast("Query copied"); } catch { showToast("Clipboard access is unavailable in this browser."); } });
  $("#chart-download").addEventListener("click", () => {
    const svg = $("#chart-wrap svg");
    if (!svg) { showToast("Run an analysis to create a chart."); return; }
    downloadBlob(new XMLSerializer().serializeToString(svg), "analysis-chart.svg", "image/svg+xml");
    showToast("Chart downloaded as SVG");
  });
  $("#data-status").textContent = "Demo data · local only";

  applyDisplaySettings();
  applyTheme(savedTheme());
  state.rows = demo;
  inspectRows();
  const startupQuestion = "Monthly revenue trend";
  $("#question-input").value = startupQuestion;
  runQuestion(startupQuestion);
})();
