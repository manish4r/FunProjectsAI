# People Intelligence: Learning & Skill-gap Dashboard

A browser-based workforce learning and capability dashboard, backed by deterministic synthetic data for 750 employees and 12 months of learning activity. No account, server-side API, or package installation is required.

## Run it

From this directory, start a local static web server:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Open [http://localhost:8000](http://localhost:8000). The app generates the demo data in the browser with a fixed seed; the same data is shown on every visit.

## What's included

- Executive KPIs for headcount, role-skill gaps, critical gaps, proficiency, completion, active learners, learning hours, mandatory compliance, readiness, and certifications.
- Department / skill proficiency heatmap, role readiness, and skill supply-versus-demand analysis.
- Learning participation trends, course completion, ratings, learning hours, assessment uplift, and department comparison.
- Employee search, sorting, paginated skill profiles, target-role readiness, development focus, and certifications.
- Cross-view department, role, location, skill, course, and reporting-period filters.
- Action alerts for skill shortages, below-target mandatory training, overdue enrollments, and certifications nearing expiry.
- CSV download with the currently filtered KPIs, management insights, employee, skill, and learning records.
- Adjustable text scaling, light/dark themes, and saved display preferences.
- Responsive layouts and keyboard-operable controls.

## Demo data and interpretation

The generated dataset contains 750 synthetic employees across seven departments and six locations, with proficiency on a 1–5 scale, role requirements, target roles, certifications, and dated learning records. Course records include enrollment status, hours, ratings, and pre/post assessment scores.

The seed includes deliberate patterns for exploring the dashboard: a high-demand AI/ML capability shortage, high learning enrollment but lower completion in Customer Success, below-target mandatory-training compliance, and enrollments that are overdue or still in progress. These patterns are illustrative, not real workforce findings. Treat the results as a product demo, not as employee performance decisions.
