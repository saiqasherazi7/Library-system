# Project memory

## Product intent & audience

- College Library Management app (single-page, Vite + React) for college library staff, mobile/phone usage expected.
- Features: dashboard Home with menu cards, stats bar (Total / Available / Issued), AI "Paper-to-Digital Scanner" upload, searchable catalog table with Issue/Return flow, manual "Add Book" form, student member directory, overdue fine tracking (₹50/day after 14 days), pending-fines total, overdue alert panel listing overdue books with borrowers.
- Catalog fields: Book Title, Author, Status (Available/Issued), Borrower Name + Roll No, fine/overdue column, quick Issue/Return button opening a modal.
- Student directory: add students (name, roll no, optional department), remove with confirmation; books-out badge; searchable name/roll/department.
- Seeded with 8 engineering/science textbooks; 4 start issued to borrowers who are seeded into the directory.

## Brand personality & voice

- Clean, modern, professional institutional tool; friendly helper-style UI copy.

## Visual design & UX direction

- Vite + React SPA, Tailwind CSS, lucide-react icons, `@/` path alias; custom font loaded.
- Navigation: Home dashboard (default landing) with large tappable menu cards (available books, borrowed books, total books, students, fines, scanner); tab nav to switch Catalog / Student Members; stats cards live in Catalog tab.
- Drag-and-drop or click-to-upload scanner box; live-updating stats; search spans titles, authors, borrower names/roll numbers, and directory fields.
- Overdue items shown via a red alert panel on Home and a fine column in the catalog table ("₹50 fine" + days overdue).
- Destructive actions use confirmation; blocking errors (e.g., removing a student with loans) get explicit messages; scanner failure states are explicit, not silent.

## Decisions, constraints & rationale

- Supabase persistence for catalog, statuses, students, and issue dates (survives reloads); DB tables seeded with the 8 books and 4 initial borrowers.
- Shared fine-calculation helper: ₹50 per day after a 14-day borrow period; used by catalog rows and Home totals.
- Manual Add Book form added after the photo-based book-add path failed for the user; scanner retained alongside it.
- Removing a student with books issued is blocked to avoid orphaning loans — must return books first.
- Duplicate roll numbers rejected (roll no is the directory key). Issuing to a student not in the directory auto-adds them.
- Gemini image extraction via server-side edge function reading the Gemini API key from server secrets — no client-side key; scanner shows a clear message until a key is configured.
- PWA added (manifest, icon, theme color, proper app name) so the app can be installed via "Add to Home Screen" from the published link — preview-pane installs don't work; users must Publish first.
- UI restricted to existing template deps (Tailwind, lucide-react, hooks) per `.bolt/prompt`.

## Open questions & assumptions

- Gemini API key not yet configured in secrets — scanner is non-functional until added.
- Assume single-library, single-admin usage; no auth/roles implemented.
- Issue dates must be stored for fine calculation — verify Supabase schema carries the borrow timestamp reliably across reloads.
- Extraction schema (titles, authors, borrower name/roll no) assumed sufficient for register photos; handwriting OCR accuracy untested.
- Department is optional and not captured in the issue flow — auto-added students may lack it.
- Fine is flat ₹50/day after 14 days; no cap or grace-period policy confirmed.