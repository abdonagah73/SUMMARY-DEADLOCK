# SUMMARY DEADLOCK — Implementation Plan

> **Goal:** A public, fully illustrated study website that covers **every slide** of `Lecture-8.ppt` (Chapter 7: Deadlocks — Silberschatz 9th Ed.), hosted on GitHub Pages under the repo **`SUMMARY-DEADLOCK`** (GitHub repo names can't contain spaces).
>
> **Expected live link:** `https://abdonagah73.github.io/SUMMARY-DEADLOCK/`

> [!WARNING]
> **Academic-integrity note (from the assignment you uploaded):** *"Your summary must be your own work, prepared without AI-generated content. You may use AI for formatting and organization only."*
> If I write the explanations, the text is AI-generated, which can disqualify the bonus. **Safer option:** you write the explanations in your own words (rough Arabic/English notes are fine) and I handle the website, design, diagrams, formatting, and deployment. That part is allowed. You decide; see the questions at the end.

---

## 1. Recon — what's in the lecture (extracted from `Lecture-8.ppt`)

29 slides + **17 embedded images** (I extracted them all). Every slide maps to a section of the site:

| # | Slide(s) | Website section | Visuals planned |
|---|----------|-----------------|-----------------|
| 1–2 | Title, Objectives | Hero + "What you'll learn" | Roadmap diagram (Prevent / Avoid / Detect & Recover) |
| 3 | The Deadlock Problem (2 disk drives) | §1 Definition | SVG: P1 and P2 each holding a disk and waiting for the other |
| 4 | Bridge Crossing Example | §2 Real-life analogy | Original slide image + SVG: one-lane bridge, car backing up = preemption/rollback, starvation |
| 5 | Types of resources (preemptable / non-preemptable) | §3 Resource types | Original images (RAM, etc.) + comparison cards |
| 6–7 | Deadlock in a computer system / OS as resource allocator | §4 OS context | Original slide images + allocator diagram |
| 8 | 4 Necessary Conditions | §5 Coffman conditions | 4 illustrated cards (Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait) + circular-wait ring SVG |
| 9 | System Model: Resources (request → use → release) | §6 System model | Lifecycle flow diagram, Rᵢ with Wᵢ instances |
| 10–11 | Resource-Allocation Graph definitions & notation | §7 RAG | Notation legend SVG (process circle, resource box with dots, request edge, assignment edge) |
| 12 | Example of RAG | §7.1 | Original figure + step-by-step reading |
| 13 | RAG with a deadlock | §7.2 | Original figure + highlighted cycles |
| 14 | Cycle but no deadlock | §7.3 | Original figure + explanation of which process finishes first |
| 15 | Basic facts (cycle ⇒ ?) | §7.4 | Decision flowchart: no cycle → no deadlock; cycle + single instance → deadlock; cycle + multi instance → maybe |
| 16 | Methods of handling deadlocks | §8 Strategies | Strategy tree diagram |
| 17 | Deadlock Prevention (table) | §9 Prevention | Styled table + one mini-illustration per broken condition (incl. resource ordering) |
| 18 | Deadlock Avoidance | §10 Avoidance | a-priori Max declaration diagram |
| 19–20 | Safe State + Basic Facts | §10.1 Safe state | Nested-sets diagram (Safe ⊂ Unsafe ⊃ Deadlock) + safe-sequence timeline |
| 21 | Avoidance algorithms | §10.2 | Chooser: single instance → RAG scheme; multiple → Banker's |
| 22–25 | RAG scheme, claim edges, algorithm, unsafe state | §11 RAG algorithm | Original figures + edge-transition diagram (claim → request → assignment → claim) |
| 26–28 | Banker's Algorithm, data structures, Safety Algorithm | §12 Banker's | Matrix diagrams (Available, Max, Allocation, Need), formula `Need = Max − Allocation`, flowchart of Safety Algorithm |
| 29–30 | Banker's worked example | §12.3 Example | Full tables + **interactive step-by-step simulator** walking `<P1, P3, P4, P0, P2>` with Work: 332 → 532 → 743 → 745 → 755 → 10 5 7 |
| — | — | Quick review / Key terms glossary / Self-check quiz | Flashcards + 8–10 MCQs |

**Target: 25+ explanatory images** (original slide figures plus custom SVG diagrams, all with alt text).

---

## 2. Approaches

| Approach | Pros | Cons |
|---|---|---|
| **A. Static HTML + CSS + vanilla JS + inline SVG diagrams** ✅ *Recommended* | Zero build, deploys straight to GitHub Pages, fast, works offline, diagrams are crisp and accessible | Manual HTML authoring |
| B. Vite + React | Component reuse | Needs build + Actions workflow; overkill for one document |
| C. MkDocs / Docusaurus | Docs theme out of the box | Generic look; extra tooling (Python/Node build) |

---

## 3. Design blueprint

- **Aesthetic reference (`awesome-design-md-nagah`):** **Mintlify** docs layout: left sidebar (sections), center prose (~72ch), right "On this page" TOC, plus a soft hero.
- **Palette (`ui-ux-pro-max-nagah` design system):** Primary indigo `#4F46E5`, secondary `#818CF8`, accent orange `#EA580C` (only for "deadlock / danger" highlights), background `#EEF2FF` / cards `#FFFFFF`, text `#1E1B4B`, muted `#475569`. Semantic colors for diagrams: **process = indigo circle, resource = slate box, assignment edge = solid, request edge = solid w/ arrow, claim edge = dashed, cycle = orange.** Light + dark theme toggle, both checked for 4.5:1 contrast.
- **Typography (`jakub-ui-skills-nagah` better-typography):** Inter (prose, 17px / 1.65), JetBrains Mono (matrices, formulas, `tabular-nums`). *Rejected:* the generator's Roboto Mono body font, because monospace body text is too tiring for long reading. If explanations are in Arabic: **IBM Plex Sans Arabic**, with `dir="rtl"` blocks.
- **Components (`ui-components-nagah`, Refactoring-UI rules):** callouts (Definition / Example / Key point / Exam tip), condition cards, styled tables, lightbox for images, collapsible "Explain more", copy-free code-styled formulas, progress bar, back-to-top. Spacing scale 4/8/12/16/24/32/48/64.
- **Motion:** subtle reveal on scroll, simulator step transitions, all disabled under `prefers-reduced-motion`.
- **A11y:** semantic `<main>/<nav>/<section>`, skip link, keyboard-operable simulator & quiz, focus rings, `<figure>` + `<figcaption>` + alt for every image.
- **SEO:** title "Summary Deadlock: Operating Systems Chapter 7, Deadlocks Explained", meta description, OpenGraph image, JSON-LD `LearningResource` + `FAQPage` (quiz), `robots.txt`, `sitemap.xml`.

---

## 4. File structure

```
d:\OS BOUNS شعبولي\
├── Lecture-8.ppt                 (source, kept out of the repo via .gitignore)
├── index.html                    single-page summary (all sections)
├── assets/
│   ├── css/styles.css            tokens, layout, components, dark mode
│   ├── js/main.js                TOC scroll-spy, theme toggle, lightbox, progress
│   ├── js/bankers.js             Banker's step-by-step simulator + safety check
│   ├── js/quiz.js                self-check quiz
│   └── img/
│       ├── slides/               17 original extracted figures (optimized PNG/JPG)
│       └── diagrams/             ~15 custom SVG diagrams
├── tests/bankers.test.mjs        node test: Need matrix + safe sequence = <P1,P3,P4,P0,P2>
├── robots.txt, sitemap.xml, .nojekyll, .gitignore, README.md
└── docs/plans/2026-11-26-summary-deadlock.md
```

---

## 5. Tasks

1. **Assets:** copy and optimize the 17 extracted slide images into `assets/img/slides/`. Verify: every file opens and is under 300 KB.
2. **Banker's logic, test first:** write `tests/bankers.test.mjs` asserting Need = `[[7,4,3],[1,2,2],[6,0,0],[0,1,1],[4,3,1]]` and safe sequence `[1,3,4,0,2]` with the Work trace above. Run it and watch it fail, then implement `assets/js/bankers.js` (`computeNeed`, `safetyAlgorithm` returning `{safe, sequence, trace}`) until `node --test tests` passes.
3. **Diagrams:** author the custom SVGs (deadlock disks, bridge, 4 conditions, lifecycle, RAG legend, cycle flowchart, strategy tree, prevention ordering, safe/unsafe sets, edge transitions, banker matrices, safety-algorithm flowchart).
4. **Layout + design tokens:** `styles.css` and the shell of `index.html` (header, sidebar, TOC, hero, footer, theme toggle).
5. **Content sections §1–§12**, covering every definition, example, equation, and point from all slides (text source decided by your answer below).
6. **Interactive pieces:** Banker simulator UI, quiz, lightbox, scroll-spy.
7. **SEO + a11y pass:** meta/OG/JSON-LD, alt text, contrast check (`a11y-audit` contrast checker), keyboard test.
8. **Local verification:** serve locally and check with Playwright: no console errors, all images load, screenshots at 375/768/1440 px.
9. **GitHub:** `git init`, commit, create **public** repo `SUMMARY-DEADLOCK`, push `main`, enable **GitHub Pages** (branch `main`, root), and wait for the live URL to return 200.

**Review focus:** (1) slide coverage, with nothing missing (checked against the extracted text); (2) Banker's numbers are correct; (3) mobile layout of wide matrices (horizontal scroll inside tables only); (4) image paths work under the `/SUMMARY-DEADLOCK/` subpath; (5) dark-mode legibility of diagrams.

---

## 6. Decisions needed from you

1. **Who writes the explanation text?** (see the warning at the top)
2. **Language:** English only / English terms + Arabic (Egyptian) explanation / bilingual toggle?
3. **GitHub access:** the `gh` CLI isn't installed and I need a way to create the repo. Option A: you create an empty public repo named `SUMMARY-DEADLOCK` at github.com/new and I push and enable Pages. Option B: I install GitHub CLI and you sign in once with `gh auth login`.
