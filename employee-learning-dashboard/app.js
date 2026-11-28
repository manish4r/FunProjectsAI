const DEPARTMENTS = ["Engineering", "Product", "Sales", "Customer Success", "Operations", "Finance", "People"];
const LOCATIONS = ["New York", "London", "Bengaluru", "Singapore", "Toronto", "Berlin"];
const SKILLS = ["Python", "Data Analysis", "Cloud Architecture", "AI / ML", "Cybersecurity", "Product Strategy", "Communication", "Project Management", "Customer Success", "Sales Enablement", "Financial Modeling", "Data Storytelling"];
const ROLE_MAP = {
  Engineering: ["Software Engineer", "Data Engineer", "Cloud Engineer", "Security Analyst"],
  Product: ["Product Manager", "Product Designer", "Business Analyst"],
  Sales: ["Account Executive", "Sales Operations Analyst", "Solutions Consultant"],
  "Customer Success": ["Customer Success Manager", "Support Specialist", "Implementation Lead"],
  Operations: ["Operations Analyst", "Program Manager", "Process Improvement Lead"],
  Finance: ["Financial Analyst", "Finance Business Partner", "Risk Analyst"],
  People: ["People Partner", "Talent Acquisition Partner", "Learning Specialist"],
};
const ROLE_SKILLS = {
  "Software Engineer": [["Python", 4], ["Cloud Architecture", 3], ["Cybersecurity", 3], ["AI / ML", 2], ["Communication", 3]],
  "Data Engineer": [["Python", 4], ["Data Analysis", 4], ["Cloud Architecture", 4], ["AI / ML", 3], ["Data Storytelling", 2]],
  "Cloud Engineer": [["Cloud Architecture", 5], ["Cybersecurity", 3], ["Python", 3], ["Project Management", 2]],
  "Security Analyst": [["Cybersecurity", 5], ["Cloud Architecture", 3], ["Data Analysis", 3], ["Communication", 2]],
  "Product Manager": [["Product Strategy", 4], ["Data Analysis", 3], ["AI / ML", 2], ["Communication", 4], ["Project Management", 3]],
  "Product Designer": [["Product Strategy", 3], ["Communication", 4], ["Data Analysis", 2], ["Project Management", 2]],
  "Business Analyst": [["Data Analysis", 4], ["Communication", 3], ["Data Storytelling", 3], ["Project Management", 2]],
  "Account Executive": [["Sales Enablement", 4], ["Communication", 4], ["Data Analysis", 2], ["Customer Success", 3]],
  "Sales Operations Analyst": [["Data Analysis", 4], ["Sales Enablement", 3], ["Data Storytelling", 3], ["Project Management", 2]],
  "Solutions Consultant": [["Sales Enablement", 3], ["Communication", 4], ["Cloud Architecture", 2], ["Customer Success", 3]],
  "Customer Success Manager": [["Customer Success", 4], ["Communication", 4], ["Data Analysis", 2], ["Project Management", 2]],
  "Support Specialist": [["Customer Success", 4], ["Communication", 4], ["Cybersecurity", 2], ["Data Analysis", 2]],
  "Implementation Lead": [["Project Management", 4], ["Customer Success", 3], ["Communication", 3], ["Data Analysis", 2]],
  "Operations Analyst": [["Data Analysis", 3], ["Project Management", 3], ["Data Storytelling", 2], ["Communication", 2]],
  "Program Manager": [["Project Management", 4], ["Communication", 4], ["Data Analysis", 2], ["Product Strategy", 2]],
  "Process Improvement Lead": [["Project Management", 3], ["Data Analysis", 3], ["Communication", 3], ["Data Storytelling", 2]],
  "Financial Analyst": [["Financial Modeling", 4], ["Data Analysis", 3], ["Data Storytelling", 2], ["Communication", 2]],
  "Finance Business Partner": [["Financial Modeling", 4], ["Communication", 3], ["Data Analysis", 3], ["Data Storytelling", 2]],
  "Risk Analyst": [["Financial Modeling", 3], ["Cybersecurity", 3], ["Data Analysis", 3], ["Communication", 2]],
  "People Partner": [["Communication", 4], ["Data Analysis", 2], ["Project Management", 2], ["Customer Success", 2]],
  "Talent Acquisition Partner": [["Communication", 4], ["Data Analysis", 2], ["Project Management", 2], ["Sales Enablement", 2]],
  "Learning Specialist": [["Communication", 3], ["Project Management", 3], ["Data Storytelling", 3], ["Data Analysis", 2]],
};
const COURSES = [
  { name: "Applied AI for Business", skill: "AI / ML", hours: 12, mandatory: false },
  { name: "Data Storytelling with Impact", skill: "Data Storytelling", hours: 8, mandatory: false },
  { name: "Cloud Foundations", skill: "Cloud Architecture", hours: 10, mandatory: false },
  { name: "Cybersecurity Essentials", skill: "Cybersecurity", hours: 6, mandatory: true },
  { name: "Leading Projects to Delivery", skill: "Project Management", hours: 9, mandatory: false },
  { name: "Customer First: Service Excellence", skill: "Customer Success", hours: 5, mandatory: false },
  { name: "Product Strategy Lab", skill: "Product Strategy", hours: 8, mandatory: false },
  { name: "Excel to Insight: Data Analysis", skill: "Data Analysis", hours: 7, mandatory: false },
  { name: "Financial Modeling: Core Skills", skill: "Financial Modeling", hours: 11, mandatory: false },
  { name: "Inclusive Workplace & Conduct", skill: "Communication", hours: 3, mandatory: true },
  { name: "Consultative Selling", skill: "Sales Enablement", hours: 6, mandatory: false },
];
const CERT_NAMES = ["Cloud Practitioner", "Security Foundations", "Data Analytics Professional", "Project Leadership", "AI Essentials", "Financial Modeling"];
const FIRST_NAMES = ["Avery", "Jordan", "Taylor", "Morgan", "Riley", "Casey", "Jamie", "Cameron", "Alex", "Quinn", "Drew", "Skyler", "Reese", "Parker", "Rowan", "Sage", "Emerson", "Finley", "Robin", "Kendall", "Arden", "Blake", "Shiloh", "Dakota"];
const LAST_NAMES = ["Morgan", "Patel", "Chen", "Williams", "Kim", "Singh", "Garcia", "Brown", "Shah", "Taylor", "Nguyen", "Khan", "Wilson", "Reed", "Anderson", "Lopez", "Clark", "Thomas", "Lewis", "Martin", "Davis", "Scott", "Young", "Walker"];
const VIEW_COPY = {
  overview: ["Overview", "Learning that moves us forward.", "A clear view of workforce capability, learning momentum, and what to do next."],
  skills: ["Skills & readiness", "Build tomorrow's capability.", "See where current proficiency falls short and which skills matter most."],
  learning: ["Learning analytics", "Make learning count.", "Understand participation, completion, and the outcomes your programs deliver."],
  people: ["People profiles", "Every skill has a story.", "Explore employee profiles and uncover the next step toward role readiness."],
};
const state = {
  employees: [],
  enrollments: [],
  view: "overview",
  page: 0,
  search: "",
  sort: "gap",
  filters: { department: "all", role: "all", location: "all", skill: "all", course: "all", period: "365" },
};
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const numberFormat = new Intl.NumberFormat("en-US");

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}
const random = seededRandom(20261129);
const pick = (items) => items[Math.floor(random() * items.length)];
const between = (min, max) => min + random() * (max - min);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const dateDaysAgo = (days) => new Date(Date.now() - days * 86400000);
const dateLabel = (date) => date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

function buildDataset() {
  const employees = [];
  const enrollments = [];
  const now = new Date();
  for (let index = 0; index < 750; index += 1) {
    const department = DEPARTMENTS[index % DEPARTMENTS.length];
    const role = pick(ROLE_MAP[department]);
    const requirements = ROLE_SKILLS[role];
    const skills = {};
    for (const skill of SKILLS) {
      const required = requirements.find((item) => item[0] === skill)?.[1] || 0;
      const base = required ? required - between(0.35, 1.65) : between(1.7, 3.9);
      const shortageBoost = skill === "AI / ML" ? 0.75 : skill === "Data Analysis" ? 0.25 : 0;
      skills[skill] = { current: Math.round(clamp(base - shortageBoost + between(-0.2, 0.8), 1, 5) * 10) / 10, required };
    }
    const targetRole = random() < 0.69 ? role : pick(ROLE_MAP[department].filter((item) => item !== role));
    const employee = {
      id: `EMP-${String(1001 + index).padStart(4, "0")}`,
      first: pick(FIRST_NAMES),
      last: pick(LAST_NAMES),
      department,
      location: pick(LOCATIONS),
      role,
      targetRole,
      skills,
      manager: `MGR-${String(1 + Math.floor(index / 18)).padStart(3, "0")}`,
      joinedDaysAgo: Math.floor(between(60, 3000)),
      certifications: [],
    };
    const certCount = random() < 0.66 ? 1 : random() < 0.18 ? 2 : 0;
    for (let cert = 0; cert < certCount; cert += 1) {
      const expiryDays = Math.floor(between(-300, 540));
      employee.certifications.push({ name: pick(CERT_NAMES), expiry: new Date(now.getTime() + expiryDays * 86400000), status: expiryDays < 0 ? "Expired" : expiryDays <= 60 ? "Expiring soon" : "Valid" });
    }
    employees.push(employee);

    const mandatoryCompletionChance = department === "Customer Success" ? 0.68 : department === "Sales" ? 0.87 : 0.93;
    for (const course of COURSES.filter((item) => item.mandatory)) {
      const completionRoll = random();
      const completed = completionRoll < mandatoryCompletionChance;
      const daysAgo = Math.floor(between(0, 365));
      enrollments.push(makeEnrollment(employee, course, daysAgo, completed, !completed && completionRoll > mandatoryCompletionChance - 0.035));
    }
    const activityCount = department === "Customer Success" ? Math.floor(between(5, 7)) : Math.floor(between(2, 5));
    for (let activity = 0; activity < activityCount; activity += 1) {
      const course = pick(COURSES.filter((item) => !item.mandatory));
      const daysAgo = Math.floor(between(0, 365));
      let completionChance = department === "Sales" && course.name === "Applied AI for Business" ? 0.51 : 0.78;
      if (course.name === "Applied AI for Business") completionChance = 0.7;
      const completed = random() < completionChance;
      enrollments.push(makeEnrollment(employee, course, daysAgo, completed, !completed && random() < 0.22));
    }
  }
  state.employees = employees;
  state.enrollments = enrollments;
}

function makeEnrollment(employee, course, daysAgo, completed, overdue) {
  const preScore = Math.round(between(38, 77));
  const gain = completed ? Math.round(between(9, 29)) : Math.round(between(0, 8));
  return {
    employeeId: employee.id,
    employee,
    course: course.name,
    skill: course.skill,
    mandatory: course.mandatory,
    status: completed ? "Completed" : overdue ? "Overdue" : "In progress",
    enrolledOn: new Date(Date.now() - daysAgo * 86400000),
    completedOn: completed ? new Date(Date.now() - Math.max(0, daysAgo - Math.floor(between(1, 24))) * 86400000) : null,
    hours: completed ? Math.round(course.hours * between(0.8, 1.25) * 10) / 10 : Math.round(course.hours * between(0.15, 0.65) * 10) / 10,
    rating: completed ? Math.round(between(3.2, 5) * 10) / 10 : null,
    preScore,
    postScore: completed ? Math.min(100, preScore + gain) : null,
  };
}

function initializeFilters() {
  const defs = [
    ["department", DEPARTMENTS],
    ["role", [...new Set(Object.values(ROLE_MAP).flat())].sort()],
    ["location", LOCATIONS],
    ["skill", SKILLS],
    ["course", COURSES.map((course) => course.name)],
  ];
  for (const [name, values] of defs) {
    const select = $(`#${name}-filter`);
    select.innerHTML = `<option value="all">All ${name === "department" ? "departments" : `${name}s`}</option>${values.map((value) => `<option value="${escapeAttribute(value)}">${escapeHtml(value)}</option>`).join("")}`;
    select.addEventListener("change", () => {
      state.filters[name] = select.value;
      state.page = 0;
      refresh();
    });
  }
  $("#period-filter").addEventListener("change", (event) => {
    state.filters.period = event.target.value;
    refresh();
  });
  $("#reset-filters").addEventListener("click", resetFilters);
}

function resetFilters() {
  for (const key of ["department", "role", "location", "skill", "course"]) {
    state.filters[key] = "all";
    $(`#${key}-filter`).value = "all";
  }
  state.filters.period = "365";
  $("#period-filter").value = "365";
  state.page = 0;
  refresh();
}

function employeesInScope() {
  return state.employees.filter((employee) =>
    (state.filters.department === "all" || employee.department === state.filters.department)
    && (state.filters.role === "all" || employee.role === state.filters.role)
    && (state.filters.location === "all" || employee.location === state.filters.location)
    && (state.filters.skill === "all" || employee.skills[state.filters.skill]?.required > 0),
  );
}

function enrollmentsInScope(employees = employeesInScope()) {
  const employeeIds = new Set(employees.map((employee) => employee.id));
  const since = dateDaysAgo(Number(state.filters.period));
  return state.enrollments.filter((record) =>
    employeeIds.has(record.employeeId)
    && record.enrolledOn >= since
    && (state.filters.course === "all" || record.course === state.filters.course)
    && (state.filters.skill === "all" || record.skill === state.filters.skill),
  );
}

function skillMetrics(employees) {
  const required = [];
  const gaps = [];
  const critical = [];
  for (const employee of employees) {
    for (const [skill, value] of Object.entries(employee.skills)) {
      if (!value.required) continue;
      required.push(value);
      const deficit = Math.max(0, value.required - value.current);
      if (deficit > 0.55) gaps.push({ employee, skill, deficit, current: value.current, required: value.required });
      if (deficit >= 1.6) critical.push({ employee, skill, deficit, current: value.current, required: value.required });
    }
  }
  const proficiency = required.length ? required.reduce((total, item) => total + item.current, 0) / required.length : 0;
  const readiness = required.length ? (required.reduce((total, item) => total + Math.min(item.current / item.required, 1), 0) / required.length) * 100 : 0;
  const peopleWithGaps = new Set(gaps.map((item) => item.employee.id)).size;
  return { required, gaps, critical, proficiency, readiness, peopleWithGaps };
}

function completionRate(records) {
  return records.length ? records.filter((record) => record.status === "Completed").length / records.length * 100 : 0;
}

function readinessForRole(employee, role) {
  const required = ROLE_SKILLS[role] || [];
  if (!required.length) return 0;
  return Math.round(required.reduce((sum, [skill, level]) => sum + Math.min((employee.skills[skill]?.current || 0) / level, 1), 0) / required.length * 100);
}

function filterSummary() {
  const active = Object.entries(state.filters).filter(([key, value]) => key !== "period" && value !== "all");
  if (!active.length && state.filters.period === "365") return "";
  const descriptors = active.map(([key, value]) => `${key}: ${value}`);
  descriptors.push(`period: ${periodDescription()}`);
  return `Showing ${descriptors.join(" · ")}`;
}

function periodDescription() {
  return ({ 30: "Last 30 days", 90: "Last 90 days", 180: "Last 6 months", 365: "Last 12 months" })[state.filters.period] || `Last ${state.filters.period} days`;
}

function refresh() {
  const employees = employeesInScope();
  const records = enrollmentsInScope(employees);
  const summary = filterSummary();
  $("#active-filter-note").textContent = summary;
  $("#active-filter-note").classList.toggle("hidden", !summary);
  $("#scope-count").textContent = `Across ${numberFormat.format(employees.length)} employee${employees.length === 1 ? "" : "s"}`;
  $("#period-label").innerHTML = `● &nbsp;${periodDescription()}`;
  if (state.view === "overview") renderOverview(employees, records);
  if (state.view === "skills") renderSkills(employees, records);
  if (state.view === "learning") renderLearning(employees, records);
  if (state.view === "people") renderPeople(employees, records);
}

function renderKpi(label, value, note, icon, tone = "") {
  return `<article class="kpi-card ${tone}"><div class="kpi-top"><span>${label}</span><span class="kpi-icon" aria-hidden="true">${icon}</span></div><div class="kpi-value">${value}</div><div class="kpi-foot">${note}</div></article>`;
}

function renderOverview(employees, records) {
  const metrics = skillMetrics(employees);
  const completed = records.filter((record) => record.status === "Completed");
  const activeLearners = new Set(records.map((record) => record.employeeId)).size;
  const learningHours = records.reduce((sum, record) => sum + record.hours, 0);
  const mandatory = records.filter((record) => record.mandatory);
  const mandatoryRate = completionRate(mandatory);
  $("#overview-kpis").innerHTML = [
    renderKpi("Total employees", numberFormat.format(employees.length), "People in current view", "♙"),
    renderKpi("Employees with skill gaps", numberFormat.format(metrics.peopleWithGaps), `${employees.length ? Math.round(metrics.peopleWithGaps / employees.length * 100) : 0}% of filtered workforce`, "◇", "amber"),
    renderKpi("Critical skill gaps", numberFormat.format(metrics.critical.length), "Gaps ≥ 1.6 proficiency points", "!", "critical"),
    renderKpi("Avg. skill proficiency", `${metrics.proficiency.toFixed(1)}<small> / 5</small>`, "Across required role skills", "↗"),
    renderKpi("Course completion", `${Math.round(completionRate(records))}%`, `${numberFormat.format(completed.length)} course completions`, "✓"),
    renderKpi("Active learners", numberFormat.format(activeLearners), `${employees.length ? Math.round(activeLearners / employees.length * 100) : 0}% of employees`, "▤"),
    renderKpi("Avg. learning hours", `${employees.length ? (learningHours / employees.length).toFixed(1) : "0.0"}<small> hrs</small>`, `${numberFormat.format(Math.round(learningHours))} total hours`, "◷"),
    renderKpi("Mandatory compliance", `${Math.round(mandatoryRate)}%`, `${mandatoryRate < 90 ? "Below 90% target" : "On track against 90% target"}`, "⌁", mandatoryRate < 90 ? "amber" : ""),
    renderKpi("Avg. role readiness", `${Math.round(metrics.readiness)}%`, "Current proficiency vs. role needs", "◎"),
    renderKpi("Certification achievement", `${employees.length ? Math.round(employees.filter((employee) => employee.certifications.some((cert) => cert.status === "Valid")).length / employees.length * 100) : 0}%`, "Employees with a valid certification", "✧"),
  ].join("");
  renderReadiness(metrics, employees);
  renderSupply(employees, "#supply-content", 5);
  $("#overview-trend").innerHTML = renderTrendChart(records, false);
  renderDepartmentPulse(employees, records);
  renderAlerts(employees, records, metrics);
}

function renderReadiness(metrics, employees) {
  const readiness = Math.round(metrics.readiness);
  const readyCount = employees.filter((employee) => readinessForRole(employee, employee.targetRole) >= 80).length;
  const closeCount = employees.filter((employee) => {
    const score = readinessForRole(employee, employee.targetRole);
    return score >= 60 && score < 80;
  }).length;
  $("#readiness-content").innerHTML = `<div class="readiness-main"><div class="readiness-ring" style="--ring:${readiness}%"><div class="ring-copy"><strong>${readiness}%</strong><span>average fit</span></div></div><div class="readiness-copy"><strong>${readyCount.toLocaleString()} people are role-ready</strong><p><b>${closeCount.toLocaleString()} more</b> are within reach with targeted development in their remaining role skills.</p></div></div><div class="readiness-breakdown"><div class="readiness-stat"><strong>${readyCount.toLocaleString()}</strong><span>Ready · 80%+</span></div><div class="readiness-stat"><strong>${closeCount.toLocaleString()}</strong><span>Near-ready · 60–79%</span></div><div class="readiness-stat"><strong>${Math.max(0, employees.length - readyCount - closeCount).toLocaleString()}</strong><span>Building · &lt;60%</span></div></div>`;
}

function aggregateSkills(employees) {
  return SKILLS.map((skill) => {
    let demand = 0;
    let supply = 0;
    let gapCount = 0;
    for (const employee of employees) {
      const entry = employee.skills[skill];
      if (entry?.required) {
        demand += entry.required;
        supply += Math.min(entry.current, entry.required);
        if (entry.required - entry.current >= 1) gapCount += 1;
      }
    }
    return { skill, demand, supply, gapCount, shortage: demand ? Math.max(0, (demand - supply) / demand) : 0, people: employees.filter((employee) => employee.skills[skill]?.required > 0).length };
  }).filter((item) => item.demand > 0).sort((a, b) => b.shortage - a.shortage);
}

function renderSupply(employees, target, limit = 12) {
  const skills = aggregateSkills(employees).slice(0, limit);
  const max = Math.max(0.05, ...skills.map((item) => item.shortage));
  $(target).innerHTML = skills.length ? `<div class="supply-list">${skills.map((item) => {
    const level = item.shortage > 0.38 ? "high" : item.shortage > 0.22 ? "medium" : "";
    return `<div class="supply-row" title="${escapeAttribute(item.gapCount)} employees below target proficiency"><span class="supply-name">${escapeHtml(item.skill)}</span><div class="supply-track"><div class="supply-fill ${level}" style="width:${Math.max(8, item.shortage / max * 100)}%"></div></div><span class="supply-gap">${Math.round(item.shortage * 100)}% gap</span></div>`;
  }).join("")}</div>` : `<div class="alert-empty">No role skill requirements in this filtered group.</div>`;
}

function monthlyCounts(records) {
  const now = new Date();
  const periodDays = Number(state.filters.period);
  const binCount = periodDays <= 30 ? 6 : periodDays <= 90 ? 6 : periodDays === 180 ? 6 : 12;
  const binDuration = periodDays / binCount;
  const months = [];
  for (let index = binCount - 1; index >= 0; index -= 1) {
    const start = new Date(now.getTime() - (index + 1) * binDuration * 86400000);
    const end = new Date(now.getTime() - index * binDuration * 86400000);
    const label = periodDays <= 90
      ? `${Math.round((index + 1) * binDuration)}d`
      : start.toLocaleDateString("en-US", { month: "short" });
    months.push({ start, end, label, enrolled: 0, completed: 0 });
  }
  for (const record of records) {
    const month = months.find((item) => record.enrolledOn >= item.start && record.enrolledOn < item.end);
    if (month) {
      month.enrolled += 1;
      if (record.status === "Completed") month.completed += 1;
    }
  }
  return months;
}

function renderTrendChart(records, large = false) {
  const months = monthlyCounts(records);
  const max = Math.max(1, ...months.map((month) => month.enrolled));
  return `<div class="trend-chart ${large ? "large-chart" : ""}"><div class="trend-bars" role="img" aria-label="Enrollments and completions over ${periodDescription().toLowerCase()}">${months.map((month) => `<div class="trend-month" title="${month.label}: ${month.enrolled} enrollments, ${month.completed} completions"><div class="trend-bar" style="height:${Math.max(month.enrolled ? 4 : 0, month.enrolled / max * 100)}%"></div><div class="trend-bar complete" style="height:${Math.max(month.completed ? 4 : 0, month.completed / max * 100)}%"></div></div>`).join("")}</div><div class="trend-labels">${months.map((month) => `<span>${month.label}</span>`).join("")}</div>${large ? "" : `<div class="trend-legend"><span><i></i> Enrolled</span><span><i class="complete"></i> Completed</span></div>`}</div>`;
}

function renderDepartmentPulse(employees, records) {
  const departments = DEPARTMENTS.filter((department) => employees.some((employee) => employee.department === department)).map((department) => {
    const group = employees.filter((employee) => employee.department === department);
    const ids = new Set(group.map((employee) => employee.id));
    const groupRecords = records.filter((record) => ids.has(record.employeeId));
    const mandatory = groupRecords.filter((record) => record.mandatory);
    return { department, count: group.length, completion: completionRate(groupRecords), mandatoryCompliance: mandatory.length ? completionRate(mandatory) : null, readiness: skillMetrics(group).readiness };
  }).sort((a, b) => a.completion - b.completion);
  const worst = departments[0];
  const lowestMandatory = departments.filter((item) => item.mandatoryCompliance !== null).sort((a, b) => a.mandatoryCompliance - b.mandatoryCompliance)[0];
  $("#department-pulse").innerHTML = `<div class="department-list">${departments.map((item) => `<div class="department-row"><span class="department-name">${escapeHtml(item.department)}</span><div class="department-track" title="${Math.round(item.readiness)}% average proficiency"><span style="width:${Math.max(2, item.completion)}%"></span></div><span class="department-rate">${Math.round(item.completion)}%</span></div>`).join("")}</div><div class="department-note"><span>Course completion · fill shows completion rate</span><strong>${lowestMandatory && lowestMandatory.mandatoryCompliance < 90 ? `${escapeHtml(lowestMandatory.department)} mandatory: ${Math.round(lowestMandatory.mandatoryCompliance)}%` : worst && worst.completion < 80 ? `${escapeHtml(worst.department)} needs support` : "All teams progressing"}</strong></div>`;
}

function renderAlerts(employees, records, metrics) {
  const alerts = [];
  const criticalSkills = aggregateSkills(employees).filter((item) => item.shortage > 0.3).slice(0, 1);
  if (criticalSkills.length) {
    const item = criticalSkills[0];
    alerts.push({ type: "critical", icon: "!", title: `${item.skill} capability shortage`, detail: `${Math.round(item.shortage * 100)}% supply gap across ${numberFormat.format(item.people)} roles requiring this skill.` });
  }
  const mandatory = records.filter((record) => record.mandatory);
  const compliance = completionRate(mandatory);
  if (mandatory.length && compliance < 90) alerts.push({ type: "warning", icon: "◷", title: "Mandatory training below target", detail: `${Math.round(compliance)}% complete in this view; prioritize overdue conduct and security learning.` });
  const stale = records.filter((record) => record.status === "Overdue").length;
  if (stale) alerts.push({ type: "warning", icon: "⌁", title: `${numberFormat.format(stale)} overdue enrollments`, detail: "Learners may need manager follow-up or time protected to complete training." });
  const expiring = employees.reduce((sum, employee) => sum + employee.certifications.filter((cert) => cert.status === "Expiring soon").length, 0);
  if (expiring) alerts.push({ type: "info", icon: "✧", title: `${numberFormat.format(expiring)} certifications expiring soon`, detail: "Review renewals in the next 60 days to protect critical capability coverage." });
  if (!alerts.length && metrics.gaps.length) alerts.push({ type: "info", icon: "◇", title: "Development opportunities identified", detail: `${numberFormat.format(metrics.gaps.length)} role-skill gaps are available for targeted learning plans.` });
  $("#alert-count").textContent = `${alerts.length} ${alerts.length === 1 ? "signal" : "signals"}`;
  $("#alerts-list").innerHTML = alerts.length ? alerts.slice(0, 4).map((alert) => `<article class="alert-card ${alert.type}"><span class="alert-mark">${alert.icon}</span><div class="alert-copy"><strong>${escapeHtml(alert.title)}</strong><p>${escapeHtml(alert.detail)}</p></div></article>`).join("") : `<div class="alert-empty">No urgent signals in this filtered view. Keep the learning momentum going.</div>`;
}

function renderSkills(employees) {
  const metrics = skillMetrics(employees);
  const skills = aggregateSkills(employees);
  $("#skills-kpis").innerHTML = [
    renderKpi("Employees in view", numberFormat.format(employees.length), "Filtered workforce", "♙"),
    renderKpi("Employees with skill gaps", numberFormat.format(metrics.peopleWithGaps), `${employees.length ? Math.round(metrics.peopleWithGaps / employees.length * 100) : 0}% of current view`, "◇", "amber"),
    renderKpi("Critical gaps", numberFormat.format(metrics.critical.length), "At least 1.6 points below target", "!", "critical"),
    renderKpi("Average proficiency", `${metrics.proficiency.toFixed(1)}<small> / 5</small>`, `Role readiness ${Math.round(metrics.readiness)}%`, "↗"),
  ].join("");
  renderHeatmap(employees);
  renderRoleReadiness(employees);
  $("#skill-supply-table").innerHTML = `<div class="table-scroll"><table class="data-table"><thead><tr><th>SKILL</th><th>PEOPLE REQUIRED</th><th>SUPPLY</th><th>DEMAND</th><th>SHORTAGE</th><th>EMPLOYEES BELOW TARGET</th></tr></thead><tbody>${skills.map((item) => {
    const coverage = item.demand ? Math.round(item.supply / item.demand * 100) : 0;
    const severity = item.shortage > 0.38 ? "" : item.shortage > 0.22 ? "medium" : "low";
    return `<tr><td><span class="skill-cell"><i class="gap-dot ${severity}"></i>${escapeHtml(item.skill)}</span></td><td>${numberFormat.format(item.people)}</td><td><div class="coverage-cell"><div class="coverage-track"><span style="width:${clamp(coverage, 0, 100)}%"></span></div>${coverage}%</div></td><td>${item.demand.toFixed(0)} pts</td><td>${Math.round(item.shortage * 100)}%</td><td>${numberFormat.format(item.gapCount)}</td></tr>`;
  }).join("") || `<tr><td class="table-empty" colspan="6">No employees in the current selection.</td></tr>`}</tbody></table></div>`;
}

function renderHeatmap(employees) {
  const departments = DEPARTMENTS.filter((department) => employees.some((employee) => employee.department === department));
  const skills = state.filters.skill === "all" ? aggregateSkills(employees).map((item) => item.skill) : [state.filters.skill].filter((skill) => employees.some((employee) => employee.skills[skill]?.required));
  const header = `<thead><tr><th>DEPARTMENT</th>${skills.map((skill) => `<th title="${escapeAttribute(skill)}">${escapeHtml(shortSkill(skill))}</th>`).join("")}</tr></thead>`;
  const rows = departments.map((department) => {
    const group = employees.filter((employee) => employee.department === department);
    return `<tr><td class="heat-department">${escapeHtml(department)}</td>${skills.map((skill) => {
      const required = group.map((employee) => employee.skills[skill]).filter((item) => item?.required);
      const gap = required.length ? required.reduce((sum, item) => sum + Math.max(0, item.required - item.current), 0) / required.length : null;
      const level = gap === null ? "low" : gap >= 1.55 ? "critical" : gap >= .95 ? "high" : gap >= .45 ? "mid" : "low";
      return `<td class="heat-cell" data-level="${level}" title="${escapeAttribute(skill)}: ${gap === null ? "not required" : `average gap ${gap.toFixed(1)} points`}">${gap === null ? "—" : gap.toFixed(1)}</td>`;
    }).join("")}</tr>`;
  }).join("");
  $("#heatmap").innerHTML = skills.length ? `<table class="heatmap" aria-label="Average skill gap by department">${header}<tbody>${rows}</tbody></table>` : `<div class="alert-empty">No matching skill requirements in this view.</div>`;
}

function renderRoleReadiness(employees) {
  const roles = [...new Set(employees.map((employee) => employee.targetRole))].map((role) => {
    const group = employees.filter((employee) => employee.targetRole === role);
    return { role, score: group.reduce((sum, employee) => sum + readinessForRole(employee, role), 0) / Math.max(1, group.length), people: group.length };
  }).sort((a, b) => b.score - a.score).slice(0, 7);
  $("#role-readiness").innerHTML = roles.length ? `<div class="readiness-list">${roles.map((item) => `<div class="role-ready-row" title="${item.people} employees"><span class="role-ready-name">${escapeHtml(item.role)}</span><div class="role-ready-track"><span style="width:${Math.round(item.score)}%"></span></div><span class="role-ready-value">${Math.round(item.score)}%</span></div>`).join("")}</div>` : `<div class="alert-empty">No target roles match these filters.</div>`;
}

function renderLearning(employees, records) {
  const completed = records.filter((record) => record.status === "Completed");
  const hours = records.reduce((sum, record) => sum + record.hours, 0);
  const avgRating = completed.length ? completed.reduce((sum, record) => sum + record.rating, 0) / completed.length : 0;
  const assessmentGain = completed.length ? completed.reduce((sum, record) => sum + record.postScore - record.preScore, 0) / completed.length : 0;
  const learners = new Set(records.map((record) => record.employeeId)).size;
  $("#learning-kpis").innerHTML = [
    renderKpi("Enrollments", numberFormat.format(records.length), `Last ${state.filters.period === "365" ? "12 months" : `${state.filters.period} days`}`, "▤"),
    renderKpi("Course completion", `${Math.round(completionRate(records))}%`, `${numberFormat.format(completed.length)} completed`, "✓"),
    renderKpi("Learning hours", `${Math.round(hours)}<small> hrs</small>`, `${learners} active learners`, "◷"),
    renderKpi("Average rating", avgRating ? `${avgRating.toFixed(1)}<small> / 5</small>` : "—", "Learner feedback on completed courses", "☆"),
  ].join("");
  $("#learning-trend").innerHTML = renderTrendChart(records, true);
  $("#learning-outcomes").innerHTML = `<div class="outcome-metrics"><div class="outcome-line"><div><span>Assessment improvement</span><small>Average post-course score gain</small></div><strong>+${assessmentGain.toFixed(0)}<small> pts</small></strong></div><div class="outcome-line"><div><span>Learner rating</span><small>Average course satisfaction</small></div><strong>${avgRating ? avgRating.toFixed(1) : "—"}<small> / 5</small></strong></div><div class="outcome-line"><div><span>Mandatory compliance</span><small>Completed mandatory enrollments</small></div><strong>${Math.round(completionRate(records.filter((record) => record.mandatory)))}<small>%</small></strong></div><div class="outcome-line"><div><span>Learning participation</span><small>Employees with at least one enrollment</small></div><strong>${employees.length ? Math.round(learners / employees.length * 100) : 0}<small>%</small></strong></div></div>`;
  renderCourseTable(records);
  renderLearningDepartments(employees, records);
}

function renderCourseTable(records) {
  const courses = COURSES.filter((course) => state.filters.course === "all" || course.name === state.filters.course).map((course) => {
    const group = records.filter((record) => record.course === course.name);
    const completed = group.filter((record) => record.status === "Completed");
    const rating = completed.length ? completed.reduce((sum, record) => sum + record.rating, 0) / completed.length : 0;
    const gain = completed.length ? completed.reduce((sum, record) => sum + record.postScore - record.preScore, 0) / completed.length : 0;
    return { ...course, enrolled: group.length, completion: completionRate(group), rating, gain };
  }).filter((course) => course.enrolled).sort((a, b) => a.completion - b.completion);
  $("#course-table").innerHTML = courses.length ? `<div class="table-scroll"><table class="data-table"><thead><tr><th>COURSE</th><th>SKILL</th><th>ENROLLED</th><th>COMPLETION</th><th>RATING</th><th>ASSESSMENT GAIN</th></tr></thead><tbody>${courses.map((course) => `<tr><td>${escapeHtml(course.name)}${course.mandatory ? ` <span class="mini-tag">REQUIRED</span>` : ""}</td><td>${escapeHtml(course.skill)}</td><td>${numberFormat.format(course.enrolled)}</td><td><div class="coverage-cell"><div class="coverage-track"><span style="width:${course.completion}%"></span></div>${Math.round(course.completion)}%</div></td><td>${course.rating ? `★ ${course.rating.toFixed(1)}` : "—"}</td><td>+${course.gain.toFixed(0)} pts</td></tr>`).join("")}</tbody></table></div>` : `<div class="alert-empty">No course enrollments match the selected period and filters.</div>`;
}

function renderLearningDepartments(employees, records) {
  const departments = DEPARTMENTS.filter((department) => employees.some((employee) => employee.department === department)).map((department) => {
    const ids = new Set(employees.filter((employee) => employee.department === department).map((employee) => employee.id));
    const group = records.filter((record) => ids.has(record.employeeId));
    return { department, completion: completionRate(group), enrollments: group.length, hours: group.reduce((sum, record) => sum + record.hours, 0) / Math.max(1, ids.size) };
  }).sort((a, b) => a.completion - b.completion);
  const maxHours = Math.max(1, ...departments.map((item) => item.hours));
  const lowest = departments[0];
  $("#learning-departments").innerHTML = `<div class="department-list">${departments.map((item) => `<div class="department-row"><span class="department-name" title="${item.enrollments} enrollments · ${item.hours.toFixed(1)} learning hours per employee">${escapeHtml(item.department)} <small>${numberFormat.format(item.enrollments)} enrolled</small></span><div class="department-track"><span style="width:${item.completion}%"></span></div><span class="department-rate">${Math.round(item.completion)}%</span></div>`).join("")}</div><div class="department-note"><span>Completion · ${maxHours.toFixed(1)} max hrs/employee</span><strong>${lowest && lowest.completion < 80 ? `${escapeHtml(lowest.department)} follow-up` : "Teams on track"}</strong></div>${lowest && lowest.completion < 80 ? `<div class="department-insight">${escapeHtml(lowest.department)} has ${numberFormat.format(lowest.enrollments)} enrollments but only ${Math.round(lowest.completion)}% completion in this period. Consider manager nudges and protected learning time.</div>` : ""}`;
}

function employeeGap(employee) {
  return Object.entries(employee.skills).map(([skill, value]) => ({ skill, deficit: Math.max(0, value.required - value.current), current: value.current, required: value.required })).filter((item) => item.required && item.deficit > .4).sort((a, b) => b.deficit - a.deficit)[0];
}

function renderPeople(employees, records) {
  const query = state.search.trim().toLowerCase();
  const filtered = employees.filter((employee) => !query || `${employee.first} ${employee.last} ${employee.id}`.toLowerCase().includes(query));
  filtered.sort((a, b) => {
    if (state.sort === "name") return `${a.last}${a.first}`.localeCompare(`${b.last}${b.first}`);
    if (state.sort === "readiness") return readinessForRole(b, b.targetRole) - readinessForRole(a, a.targetRole);
    return (employeeGap(b)?.deficit || 0) - (employeeGap(a)?.deficit || 0);
  });
  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  state.page = clamp(state.page, 0, pageCount - 1);
  const pagePeople = filtered.slice(state.page * pageSize, (state.page + 1) * pageSize);
  const recordsByEmployee = new Map();
  for (const record of records) {
    recordsByEmployee.set(record.employeeId, (recordsByEmployee.get(record.employeeId) || 0) + record.hours);
  }
  $("#people-result-count").textContent = `${numberFormat.format(filtered.length)} employee${filtered.length === 1 ? "" : "s"}`;
  $("#people-table").innerHTML = pagePeople.length ? pagePeople.map((employee) => {
    const gap = employeeGap(employee);
    const readiness = readinessForRole(employee, employee.targetRole);
    const level = readiness >= 80 ? "" : readiness >= 60 ? "medium" : "low";
    return `<tr><td><div class="employee-cell"><span class="employee-avatar">${initials(employee)}</span><div><div class="employee-name">${escapeHtml(employee.first)} ${escapeHtml(employee.last)}</div><div class="employee-id">${employee.id}</div></div></div></td><td><div class="employee-role">${escapeHtml(employee.role)}</div><div class="employee-dept">${escapeHtml(employee.department)}</div></td><td>${escapeHtml(employee.location)}</td><td>${gap ? `<span class="skill-cell"><i class="gap-dot ${gap.deficit >= 1.5 ? "" : "medium"}"></i>${escapeHtml(gap.skill)} <span class="employee-id">−${gap.deficit.toFixed(1)}</span></span>` : `<span class="skill-cell"><i class="gap-dot low"></i>No significant gap</span>`}</td><td><span class="readiness-pill ${level}">${readiness}%</span></td><td><span class="learning-cell">${(recordsByEmployee.get(employee.id) || 0).toFixed(1)} hrs</span></td><td><button class="profile-button" data-employee="${employee.id}" type="button">View profile</button></td></tr>`;
  }).join("") : `<tr><td colspan="7" class="table-empty">No employees match your search and filters.</td></tr>`;
  const start = filtered.length ? state.page * pageSize + 1 : 0;
  const end = Math.min((state.page + 1) * pageSize, filtered.length);
  $("#table-range").textContent = `Showing ${start}–${end} of ${numberFormat.format(filtered.length)} employees`;
  $("#page-indicator").textContent = `${state.page + 1} / ${pageCount}`;
  $("#prev-page").disabled = state.page === 0;
  $("#next-page").disabled = state.page >= pageCount - 1;
  $$(".profile-button", $("#people-table")).forEach((button) => button.addEventListener("click", () => showEmployeeProfile(button.dataset.employee)));
}

function showEmployeeProfile(employeeId) {
  const employee = state.employees.find((item) => item.id === employeeId);
  if (!employee) return;
  const readiness = readinessForRole(employee, employee.targetRole);
  const records = state.enrollments.filter((record) => record.employeeId === employee.id);
  const completed = records.filter((record) => record.status === "Completed");
  const requirements = ROLE_SKILLS[employee.targetRole] || [];
  const gapSkills = requirements.map(([skill, required]) => ({ skill, required, current: employee.skills[skill]?.current || 0 })).filter((item) => item.required - item.current > .4).sort((a, b) => b.required - b.current - (a.required - a.current));
  $("#employee-detail").innerHTML = `<div class="profile-detail"><div class="profile-header"><span class="employee-avatar">${initials(employee)}</span><div><h2 id="dialog-name">${escapeHtml(employee.first)} ${escapeHtml(employee.last)}</h2><p>${employee.id} · ${escapeHtml(employee.department)} · ${escapeHtml(employee.location)}</p></div></div><div class="profile-summary"><div><strong>${readiness}%</strong><span>Readiness for ${escapeHtml(employee.targetRole)}</span></div><div><strong>${completed.length}</strong><span>Courses completed</span></div><div><strong>${completed.reduce((sum, record) => sum + record.hours, 0).toFixed(1)} hrs</strong><span>Learning hours</span></div></div><h3 class="profile-section-title">Current skills vs. target proficiency</h3><div class="profile-skills">${requirements.map(([skill, required]) => {
    const current = employee.skills[skill]?.current || 0;
    const gap = current < required - .4;
    return `<div class="profile-skill ${gap ? "gap" : ""}"><span>${escapeHtml(skill)}</span><div class="skill-level-track" title="Current ${current.toFixed(1)}, required ${required}"><span style="width:${current / 5 * 100}%"></span></div><small>${current.toFixed(1)} / ${required}${gap ? " · gap" : ""}</small></div>`;
  }).join("")}</div><h3 class="profile-section-title">Development focus</h3>${gapSkills.length ? `<div class="profile-gap-list">${gapSkills.map((item) => `<span class="profile-gap-tag">${escapeHtml(item.skill)} · +${(item.required - item.current).toFixed(1)} needed</span>`).join("")}</div>` : `<p class="employee-dept">No priority skill gaps identified for this role.</p>`}<h3 class="profile-section-title">Certifications</h3>${employee.certifications.length ? employee.certifications.map((cert) => `<div class="profile-cert"><span>${escapeHtml(cert.name)}</span><span class="cert-status">${escapeHtml(cert.status)} · ${dateLabel(cert.expiry)}</span></div>`).join("") : `<p class="employee-dept">No certifications on record.</p>`}</div>`;
  $("#employee-dialog").showModal();
}

function exportReport() {
  const employees = employeesInScope();
  const records = enrollmentsInScope(employees);
  const headers = ["record_type", "metric", "value", "insight", "employee_id", "employee_name", "department", "role", "location", "target_role", "role_readiness_pct", "skill", "current_proficiency", "required_proficiency", "learning_course", "enrollment_status", "learning_hours", "course_rating", "assessment_gain", "mandatory_training", "certification"];
  const metrics = skillMetrics(employees);
  const completed = records.filter((record) => record.status === "Completed");
  const mandatory = records.filter((record) => record.mandatory);
  const learners = new Set(records.map((record) => record.employeeId)).size;
  const totalHours = records.reduce((sum, record) => sum + record.hours, 0);
  const validCertEmployees = employees.filter((employee) => employee.certifications.some((cert) => cert.status === "Valid")).length;
  const skillSupply = aggregateSkills(employees);
  const departmentStats = DEPARTMENTS.filter((department) => employees.some((employee) => employee.department === department)).map((department) => {
    const ids = new Set(employees.filter((employee) => employee.department === department).map((employee) => employee.id));
    const departmentRecords = records.filter((record) => ids.has(record.employeeId));
    const mandatoryRecords = departmentRecords.filter((record) => record.mandatory);
    return { department, completion: completionRate(departmentRecords), mandatoryCompliance: mandatoryRecords.length ? completionRate(mandatoryRecords) : null };
  }).sort((a, b) => a.completion - b.completion);
  const lowestMandatoryDepartment = departmentStats.filter((item) => item.mandatoryCompliance !== null).sort((a, b) => a.mandatoryCompliance - b.mandatoryCompliance)[0];
  const nearReady = employees.filter((employee) => {
    const readiness = readinessForRole(employee, employee.targetRole);
    return readiness >= 60 && readiness < 80;
  }).length;
  const expiringCerts = employees.reduce((sum, employee) => sum + employee.certifications.filter((cert) => cert.status === "Expiring soon").length, 0);
  const overdueEnrollments = records.filter((record) => record.status === "Overdue").length;
  const rows = [];
  const reportRow = (type, metric, value, insight = "") => {
    rows.push([type, metric, value, insight, ...Array(headers.length - 4).fill("")]);
  };
  reportRow("KPI", "Reporting period", periodDescription());
  reportRow("KPI", "Employees", employees.length);
  reportRow("KPI", "Employees with skill gaps", metrics.peopleWithGaps);
  reportRow("KPI", "Critical skill gaps", metrics.critical.length);
  reportRow("KPI", "Average skill proficiency", `${metrics.proficiency.toFixed(1)} / 5`);
  reportRow("KPI", "Course completion rate", `${Math.round(completionRate(records))}%`);
  reportRow("KPI", "Active learners", learners);
  reportRow("KPI", "Average learning hours per employee", `${employees.length ? (totalHours / employees.length).toFixed(1) : "0.0"} hrs`);
  reportRow("KPI", "Mandatory training compliance", `${Math.round(completionRate(mandatory))}%`);
  reportRow("KPI", "Average role readiness", `${Math.round(metrics.readiness)}%`);
  reportRow("KPI", "Certification achievement rate", `${employees.length ? Math.round(validCertEmployees / employees.length * 100) : 0}%`);
  reportRow("Insight", "Skill supply", "", skillSupply[0] ? `${skillSupply[0].skill} has the largest shortage at ${Math.round(skillSupply[0].shortage * 100)}% across ${skillSupply[0].people} role requirements.` : "No role skill demand in this filtered view.");
  reportRow("Insight", "Department completion", "", departmentStats[0] ? `${departmentStats[0].department} has the lowest completion at ${Math.round(departmentStats[0].completion)}%.` : "No learning activity in this filtered view.");
  reportRow("Insight", "Department mandatory compliance", "", lowestMandatoryDepartment ? `${lowestMandatoryDepartment.department} is lowest at ${Math.round(lowestMandatoryDepartment.mandatoryCompliance)}% against a 90% target.` : "No mandatory course enrollments in this filtered view.");
  reportRow("Insight", "Near-ready talent", "", `${nearReady} employees are within 20 percentage points of their target-role readiness.`);
  reportRow("Insight", "Mandatory training", "", `${Math.round(completionRate(mandatory))}% compliance; ${overdueEnrollments} filtered enrollments are overdue.`);
  reportRow("Insight", "Certification renewals", "", `${expiringCerts} certifications expire within the next 60 days.`);
  const detailRowStart = rows.length;
  for (const employee of employees) {
    const ownRecords = records.filter((record) => record.employeeId === employee.id);
    const certNames = employee.certifications.map((cert) => `${cert.name} (${cert.status})`).join("; ");
    const skills = Object.entries(employee.skills).filter(([, value]) => value.required);
    for (const [skill, value] of skills) rows.push(["Skill", "", "", "", employee.id, `${employee.first} ${employee.last}`, employee.department, employee.role, employee.location, employee.targetRole, readinessForRole(employee, employee.targetRole), skill, value.current, value.required, "", "", "", "", "", "", certNames]);
    for (const record of ownRecords) {
      const skill = employee.skills[record.skill] || { current: "", required: "" };
      rows.push(["Learning", "", "", "", employee.id, `${employee.first} ${employee.last}`, employee.department, employee.role, employee.location, employee.targetRole, readinessForRole(employee, employee.targetRole), record.skill, skill.current, skill.required, record.course, record.status, record.hours, record.rating ?? "", record.postScore === null ? "" : record.postScore - record.preScore, record.mandatory ? "Yes" : "No", certNames]);
    }
  }
  const csv = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `people-intelligence-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(`Exported filtered KPIs, insights, and ${numberFormat.format(rows.length - detailRowStart)} detail rows.`);
}

function csvCell(value) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function setView(view) {
  if (!VIEW_COPY[view]) return;
  state.view = view;
  state.page = 0;
  $$(".nav-link").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  $$(".view-panel").forEach((panel) => panel.classList.toggle("active", panel.id === `${view}-view`));
  const [title, heading, subtitle] = VIEW_COPY[view];
  $("#page-title").textContent = title;
  $("#heading-title").textContent = heading;
  $("#heading-subtitle").textContent = subtitle;
  refresh();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function initials(employee) {
  return `${employee.first[0]}${employee.last[0]}`.toUpperCase();
}

function shortSkill(skill) {
  return skill === "Cloud Architecture" ? "Cloud" : skill === "Data Storytelling" ? "Storytelling" : skill === "Financial Modeling" ? "Finance" : skill === "Sales Enablement" ? "Sales" : skill === "Customer Success" ? "Customer" : skill === "Product Strategy" ? "Product" : skill;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}
function escapeAttribute(value) {
  return escapeHtml(value).replace(/`/g, "&#96;");
}
let toastTimer;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 3600);
}

const FONT_SIZES = ["normal", "large", "larger"];
let fontSizeIndex = Math.max(0, FONT_SIZES.indexOf(localStorage.getItem("peopleintel-font-size")));

function applyDisplaySettings(announce = false) {
  const fontSize = FONT_SIZES[fontSizeIndex];
  document.documentElement.dataset.fontSize = fontSize;
  localStorage.setItem("peopleintel-font-size", fontSize);
  const decrease = $("#decrease-font");
  const increase = $("#increase-font");
  decrease.disabled = fontSizeIndex === 0;
  increase.disabled = fontSizeIndex === FONT_SIZES.length - 1;
  decrease.setAttribute("aria-label", fontSizeIndex === 0 ? "Font size is at its standard setting" : "Decrease font size");
  increase.setAttribute("aria-label", fontSizeIndex === FONT_SIZES.length - 1 ? "Font size is at its largest setting" : "Increase font size");
  decrease.title = decrease.getAttribute("aria-label");
  increase.title = increase.getAttribute("aria-label");
  if (announce) showToast(`Font size: ${fontSize === "normal" ? "standard" : fontSize}`);
}

function savedTheme() {
  const stored = localStorage.getItem("peopleintel-theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme, announce = false) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("peopleintel-theme", theme);
  const button = $("#theme-toggle");
  const isDark = theme === "dark";
  button.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  button.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
  $(".theme-icon", button).textContent = isDark ? "☀" : "◐";
  $('meta[name="theme-color"]').setAttribute("content", isDark ? "#171f1a" : "#f5f7f5");
  if (announce) showToast(isDark ? "Dark mode on" : "Light mode on");
}

function attachEvents() {
  $$(".nav-link").forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
  $$("[data-navigate]").forEach((button) => button.addEventListener("click", () => setView(button.dataset.navigate)));
  $("#export-button").addEventListener("click", exportReport);
  $("#decrease-font").addEventListener("click", () => {
    if (fontSizeIndex > 0) {
      fontSizeIndex -= 1;
      applyDisplaySettings(true);
    }
  });
  $("#increase-font").addEventListener("click", () => {
    if (fontSizeIndex < FONT_SIZES.length - 1) {
      fontSizeIndex += 1;
      applyDisplaySettings(true);
    }
  });
  $("#theme-toggle").addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true);
  });
  $("#people-search").addEventListener("input", (event) => {
    state.search = event.target.value;
    state.page = 0;
    renderPeople(employeesInScope(), enrollmentsInScope());
  });
  $("#people-sort").addEventListener("change", (event) => {
    state.sort = event.target.value;
    state.page = 0;
    renderPeople(employeesInScope(), enrollmentsInScope());
  });
  $("#prev-page").addEventListener("click", () => {
    state.page = Math.max(0, state.page - 1);
    renderPeople(employeesInScope(), enrollmentsInScope());
  });
  $("#next-page").addEventListener("click", () => {
    state.page += 1;
    renderPeople(employeesInScope(), enrollmentsInScope());
  });
  $("#dialog-close").addEventListener("click", () => $("#employee-dialog").close());
  $("#employee-dialog").addEventListener("click", (event) => {
    if (event.target === $("#employee-dialog")) $("#employee-dialog").close();
  });
}

buildDataset();
initializeFilters();
attachEvents();
applyTheme(savedTheme());
applyDisplaySettings();
setView("overview");
