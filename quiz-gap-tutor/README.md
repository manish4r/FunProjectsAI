# Gapwise: Adaptive Quiz-to-Concept Gap Tutor

A browser-based fraction and ratio tutor that turns five diagnostic questions into a targeted concept review, an everyday analogy, and short mastery checks.

## Run it

The app uses `fetch()` to load its JSON content, so open it through a local web server rather than directly as a `file://` page. From the project folder, run:

```powershell
python -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

## What's included

- An 18-question JSON bank covering fraction meaning, equivalence, comparison, fraction operations, and ratios. Each question includes tags, prerequisite mappings, answer feedback, and misconception signals for multiple-choice distractors.
- Five-question interactive diagnostics with multiple-choice and short-answer formats.
- A transparent, local pattern matcher that connects selected distractors to likely prerequisite misconceptions and groups missed questions by concept.
- A tailored mini-lesson, real-world analogy, learning steps, and two mastery questions for each diagnosed concept.
- Responsive layout, keyboard-operable controls, and no accounts, external APIs, or API keys.
- Adjustable text size and a dark/light theme control in the top bar, with preferences saved in the browser.

## How diagnosis works

This self-contained demo uses expert-authored answer rules rather than a hosted generative-AI model. For multiple-choice questions, each distractor is mapped to a likely misconception; short-answer questions use accepted answers and provide concept-level review if missed. The results are learning guidance, not a grade or a definitive assessment.

Question content lives in `questions.json`; concept explanations, analogies, and mastery checks live in `concepts.json`.
