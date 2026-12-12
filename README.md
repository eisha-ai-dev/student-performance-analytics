# Student Performance Analytics System
A browser-based tool for managing student records, analysing performance and exploring Data Structures & Algorithms. Vanilla HTML/CSS/JS, Chart.js (CDN), LocalStorage. No backend.

## Problem
Teachers need a quick way to see class performance and who may need extra support.

## Objectives
Manage records, compute grades automatically, visualise results, and demonstrate real searching/sorting algorithms with measured performance.

## Features
Dashboard, student CRUD with validation, filters, analytics charts, Linear/Binary Search traces, step-by-step sorting lab, benchmark charts, undo, demo-data reset, toasts and confirm dialogs, responsive sidebar.

## Algorithms
Linear Search, Binary Search (data sorted first, verified), Bubble, Selection, Insertion, Merge, Quick Sort (all hand-written, instrumented).

## Data structures
Array (records), Object (profiles), Map (ID lookup), Linked List (recent activity), Queue (pending records demo), Stack (undo).

## Complexity
| Algorithm | Best | Average | Worst | Space |
|---|---|---|---|---|
| Linear Search | O(1) | O(n) | O(n) | O(1) |
| Binary Search | O(1) | O(log n) | O(log n) | O(1) |
| Bubble | O(n) | O(n²) | O(n²) | O(1) |
| Selection | O(n²) | O(n²) | O(n²) | O(1) |
| Insertion | O(n) | O(n²) | O(n²) | O(1) |
| Merge | O(n log n) | O(n log n) | O(n log n) | O(n) |
| Quick | O(n log n) | O(n log n) | O(n²) | O(log n) avg, O(n) worst |

Grading: A ≥ 85, B ≥ 70, C ≥ 60, D ≥ 50, F < 50 (edit `GRADE_SCALE` in `js/students.js`). "Needs Academic Support" = below 50%.

## Structure
`index.html`, `css/`, `js/` (app, students, search, sorting, algorithms, analytics, storage, validation), `assets/`.

## Run
Double-click `index.html`, or run `python -m http.server` in this folder and open http://localhost:8000.

## GitHub Pages
Upload the folder contents to a repository, then Settings → Pages → Deploy from branch → `main` / root.

## Online / offline
Only Chart.js comes from a CDN. Offline, everything works and charts appear as simple bars.

## Benchmark method
Each size uses one dataset generated from the seed, so all five algorithms get identical input. Sorting runs in a Web Worker and can be cancelled. Time uses `performance.now()` and differs between runs and devices; comparisons, swaps and moves repeat for the same seed. Quick Sort uses the last element as pivot, so sorted input is its worst case.

## Data
Records marked "demo" are fictional. Reset restores demo records and keeps the ones you added. Data stays in one browser's LocalStorage: no sync, no multi-user access, not a secure database. Unreadable stored data is copied to `spas.students.v2.backup`. Undo history and the queue clear on page refresh.

## Testing
`python tests/test.py` (needs Playwright) checks sorting, search, add, undo, reset, escaping and the benchmark.

## Author
Add your name here.
