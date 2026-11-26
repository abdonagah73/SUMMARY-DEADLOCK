# SUMMARY DEADLOCK — Operating Systems Lecture 8 (Chapter 7)

🔗 **Live Website:** [https://abdonagah73.github.io/SUMMARY-DEADLOCK/](https://abdonagah73.github.io/SUMMARY-DEADLOCK/)

Complete, richly illustrated slide-by-slide study website for **Operating Systems — Lecture 8: Deadlocks** (*Operating System Concepts*, 9th Edition — Silberschatz, Galvin & Gagne).

## Highlights
- **100% Slide Coverage (Slides 1–30):** Every definition, analogy, theorem, condition table, Resource-Allocation Graph case, equation, and matrix trace explained thoroughly.
- **30 Visual Diagrams & Figures:** 14 original lecture figures + 16 custom high-clarity SVG diagrams with interactive click-to-zoom lightbox.
- **Interactive Banker's Algorithm Simulator:** Step forward/backward through the `T0` snapshot (`<P1, P3, P4, P0, P2>`), watch `Work` update live (`[3,3,2] → [10,5,7]`), and test custom `Request_i` vectors against the Safety Algorithm.
- **Bilingual Study Mode (`EN + شرح عربي` / `English Only`):** Toggle instant Egyptian-Arabic intuition notes alongside academic English terminology, plus Light/Dark themes and print-ready PDF layout.
- **10-Question Self-Check Exam Quiz:** Instant slide-referenced feedback.

## Running Tests Locally
```bash
node --test tests/bankers.test.mjs
```
