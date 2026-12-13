# LifeSystem — Development Log

A running record of mistakes, bugs, gaps, and fixes, kept from Week 4 onward.
The goal isn't to hide these — it's to prove they were understood and resolved,
and to have a real reference for what broke and why.

---

## Week 26 (dashboard v1)

**In my own words (Week 26):** WRITE 3-4 SENTENCES HERE FROM MEMORY.

**What was built:** a dashboard in `frontend/web` made of small components
(`StatusHeader`, `DomainCards`, `DomainRadar` using recharts, `StateMessage`).
Status and guidance load in separate requests with their own loading and error
states, so one failure no longer hides the other. The lowest domain is
highlighted as "needs most attention", and a user with all-zero scores sees a
prompt to take the assessment instead of empty cards. Verified in the browser
with `testuser1` (commits 059305d, b113302).

**Backend fix (guidance wording):** the guidance message congratulated the user
for a quest not yet done ("Great job working on your growth..."). Fixed three
ways: the prompt now says the quest is not done and the model must invite, not
praise; `validate_llm_output` rejects praise or "you completed" wording, so the
template fallback is used instead; and the model now sees neutral mode labels
("gentle day" / "regular day") instead of "recovery". Internal mode names are
unchanged. 8 new tests (157 passing). Verified live: `source: llm`,
`fallback_reason: null`, message now reads as an invitation.

**Problems hit and fixed:**
- `npm install recharts` was run from the repo root, so `package.json`,
  `package-lock.json` and `node_modules` appeared at the root. Deleted them and
  reinstalled inside `frontend/web`. *Lesson: check the prompt path before
  running npm, and read `git status` before committing.*
- `npm run dev` was run from `frontend/` instead of `frontend/web/`
  (`ENOENT package.json`). *Lesson: npm commands run where package.json is.*
- The radar chart's axis tick numbers overlapped along one spoke. Fix: hid the
  radius ticks.
- After the prompt change the model started its message with "Today is a regular
  day." (it echoed the neutral label).

**Known gaps (deferred):**
- The status API has no XP-to-next-level value, so there is no real XP progress
  bar yet.
- No trend chart: there is no history endpoint (the API only returns a "not
  enough history" sentence).
- The quest has no Complete button yet (Week 27).
- Domain score scale (max 5) is hard-coded in the frontend.
- Empty state for a brand-new user not yet tested in the browser.
- Prompt line telling the model not to repeat the day type is not added yet.

**Closed from earlier weeks:** the "Great job on your quest" wording (Week 25
gap) and the "recovery" label sent to the model (Week 24 gap).

---

## Week 25 (React frontend foundation)

**In my own words (Week 25):** WRITE 3-4 SENTENCES HERE FROM MEMORY.

**What was built:** a Vite + React app in `frontend/web` with react-router-dom:
login, register, a two-step onboarding (profile, then the assessment) and a
dashboard showing `/status` and `/guidance/today`. All backend calls live in one
`api.js` (it sends login as form data and turns FastAPI errors into readable
messages). Login state lives in an `AuthProvider`; protected routes redirect to
`/login`. In development, Vite proxies `/api` to the backend on port 8000, so no
CORS change was needed. Verified in the browser: login, wrong password, logout,
register + onboarding, dashboard.

**Problems hit and fixed:**
- `npm create vite` asked "Ok to proceed? (y)" and my next command (`cd web`) was
  typed into that prompt, which cancelled it. *Lesson: when a prompt is waiting,
  answer it before typing anything else.*
- A stray empty file named `git` was committed to the repo root (a mistyped
  command). Removed in a follow-up commit. *Lesson: read `git status` line by line
  before committing; every line is a file you are about to publish.*
- The new-user dashboard looked empty in a screenshot taken before
  `/guidance/today` replied. A refresh showed it. Not a bug, but the page has no
  loading state yet.

**Known gaps (deferred):**
- The token is in `localStorage`, which any script on the page can read. Acceptable
  for development; revisit before deployment (Week 31).
- No loading or empty states: a new user with no assessment sees no domain scores
  and no explanation.
- The Vite proxy is development-only. Production needs CORS or a reverse proxy.
- No frontend tests yet.
- Guidance wording showed "Great job on your quest to read 10 pages" for a quest
  not yet completed today (to check in Week 26).

---

## Week 24 (LLM integration - milestone gate for Weeks 21-24)

**In my own words (Week 24):** WRITE 3-4 SENTENCES HERE FROM MEMORY.

**What was built:** a provider-agnostic LLM client (`llm.py`, any OpenAI-compatible
API, configured only through `.env`) and `GET /guidance/today` (`guidance.py`). The
backend picks the quest and activity; the LLM only drafts one short line, as strict
JSON `{message, tone}`. Every reply passes a schema check and the Week 23 output
filter; anything else falls back to a template and the response says why
(`source`, `fallback_reason`). Identical facts are cached for 10 minutes. 149 tests
pass. Verified live with Gemini (`source: llm`).

**Data sent to the provider:** only four facts (mode, a feeling label from a fixed
list, one quest title, one activity title). No names, emails, notes or history.
Google's free tier states prompts may be used to improve their products, so
nothing personal may ever be added to this prompt.

**Problems hit and fixed:**
- `http_404` from Gemini: the docs page listed `gemini-2.5-flash-lite` but the API
  said it was no longer available to new users and named `gemini-3.5-flash-lite`.
  Found by running a small diagnostic that printed Google's real error body.
  *Lesson: docs lag the API; test the endpoint, and make errors observable
  (`fallback_reason`) so a failure is diagnosable.*
- An API key was shown in a screenshot. It was deleted and replaced.
  *Lesson: never screenshot, paste or commit keys; blur them first.*
- `.env.example` was committed without the new LLM lines; fixed in a follow-up commit.
- The model repeated the internal word "recovery" in its message ("feel stressed in
  recovery"), which can read as addiction recovery.

**Known gaps (deferred):**
- Change the mode label sent to the model from "recovery" to a neutral phrase
  (for example "gentle day") and add a test. *(Closed in Week 26.)*
- The output filter is pattern-based and can miss cleverly worded harmful text.
- Free-tier limits and model names change; a `429` or `404` falls back to templates.
- The cache is in memory: it resets on restart and is not shared between workers.
- `/safety/check` is still not applied to goal titles and descriptions.

---

## Week 23 (safety layer)

**In my own words (Week 23):** WRITE 3-4 SENTENCES HERE FROM MEMORY.

**What was built:** `safety.py` + `safety_policy.json`; `POST /safety/check`
(escalate / redirect / none), `GET /safety/resources`, an output gate
(`safe_output`) for generated text, and a `support_prompt` on `/recovery/status`
after 3+ strain check-ins in 72h (hidden once the latest check-in is "okay").
126 tests pass.

**Bugs caught by my own tests (fixed):**
- "self-harming" slipped past the crisis rule (the pattern ended in a word
  boundary right after "harm"). Fix: allow `harm(ing|ed|s)`.
- "This breathing exercise will cure your anxiety" slipped past the output
  filter (it only matched a fixed list of subject words). Fix: match the claim
  verb + target instead of the subject.
*Lesson: write the failing cases first; the examples I thought of were not the
ones that broke.*

**Known gaps (deferred):**
- Pattern matching is not understanding: it misses indirect wording and will
  over-flag some jokes ("I want to die laughing"). It errs towards support.
- English only.
- Helpline numbers (Tele-MANAS, 988, Samaritans) must be re-verified before the
  Week 31 deployment.
- `/safety/check` is not yet applied to existing free-text fields (goal titles
  and descriptions). Wire it in during Week 24/27.

---

## Weeks 21-22 (recovery mode, content recommendations)

**In my own words (Weeks 21-22):** WRITE 3-4 SENTENCES HERE FROM MEMORY.

**Design decisions:**
- No free-text notes in check-ins (data minimization, per SAFETY.md).
- Recovery state is derived from the latest check-in (strain state within 24h),
  not a stored flag, so it can't get stuck on.
- Recovery mode only guides suggestions (easy quests, 20 minutes or less, 50 XP
  target). Quest completion is never blocked or penalised.
- The content catalog is JSON data plus pure ranking functions; a test scans
  the catalog text for clinical or treatment wording.

**Known gaps (deferred):**
- Recovery completions still count towards difficulty streaks, so a tired day on
  an easy quest can push the user up a level.
- Quests have no duration data, so recovery mode's "short quest" filter is weak
  (unknown duration is allowed).
- Content recommendations have no feedback loop yet (likes/dislikes in Week 28).
- The catalog is small and hand-written, with no real links.
- Profile `preferences` is an unvalidated JSON blob; unknown categories are
  silently ignored.

**Process (Week 20 commit):** `git add .` was run from `backend/`, which skipped
files outside it (DEVLOG.md, frontend/). *Lesson: run git commands from the repo root.*

---

## Weeks 17-20 (difficulty, bottlenecks, next action, explainability)

**In my own words (Week 20):** WRITE 3-4 SENTENCES HERE FROM MEMORY.

**Bug found and fixed (Week 20):** the explain endpoint labelled a hard quest
"high confidence" with `recommended_now: true` for an easy-level user. Fix:
confidence is capped at 0.6 on a difficulty mismatch, and `recommended_now`
now requires a level match. Verified in pytest (55 passed) and live in Swagger
(explain/3 = 0.6 medium false; explain/2 = 0.95 high true).
*Lesson: a score needs a hard "don't recommend" rule when a constraint is
violated. Score alone isn't enough.*

**Known gaps (deferred):**
- Confidence is a heuristic, not a calibrated probability: correlated factors
  (low score, active goal) are counted more than once.
- Quest catalog is thin at medium/hard (all Physical quests are easy; Career
  has one medium quest).
- Difficulty streak is uncapped once the user reaches "hard".
- Bottleneck "no activity" low-severity entries can appear as the 7-day
  window rolls.
- Pydantic `class Config` deprecation warning (harmless; switch to `ConfigDict`).
- A resubmitted assessment overwrites the previous one.

---

## Environment & tooling

- **`__init__.py` creation "error"**: VS Code's error tooltip rendered double
  underscores as markdown italics, making it look like a different, invalid
  filename. Not a real bug — just a confusing UI rendering quirk.
- **`.env.example` created as a folder, not a file**: used "New Folder" instead
  of "New File" in VS Code. Fixed by deleting and recreating correctly.
  *Lesson: a file with an expand-arrow (▸) in the Explorer is a folder.*
- **`.eve.example` typo**: mistyped the filename when creating it (missing "n").
  Fixed with a rename; re-committed.
- **`uvicorn` run from the wrong directory** (repeated several times):
  running `uvicorn app.main:app` from `LifeSystem/` instead of
  `LifeSystem/backend/` caused `ModuleNotFoundError: No module named 'app'`.
  *Lesson: `app.main:app` only resolves correctly from inside `backend/`.*
- **Forgot PostgreSQL password**: resolved by temporarily setting
  `pg_hba.conf` auth method to `trust`, resetting the password via `psql`,
  then reverting `pg_hba.conf` back to `scram-sha-256`.
- **Special characters in the DB password broke `DATABASE_URL`**: an `@` in
  the password collides with the `user:pass@host` URL syntax. Fixed by
  URL-encoding it as `%40`.

## Code mistakes (mostly from pasting at the wrong location)

- **`config.py` missing `from pydantic_settings import BaseSettings`**:
  import got dropped when editing. Caused `NameError`.
- **`main.py` duplicated imports/`include_router` calls** (happened twice):
  new code pasted at the cursor instead of replacing the whole file.
- **`routers/auth.py` — `login` function split in half**: a paste landed
  mid-function, interleaving `register`, `login`, and imports incorrectly.
- **`services/auth.py` — accidentally deleted `hash_password`/
  `verify_password`**: a replace-paste only included the new JWT function.
- **`models.py` missing `from sqlalchemy.orm import relationship`**: added
  a `relationship(...)` field without its import.
- **Lesson learned across all of the above**: select-all-then-paste for full
  file replacements, never paste at the cursor into an existing file.

## Design/logic bugs caught via testing

- **`NoReferencedTableError` on `goals.domain_id`**: no SQLAlchemy `Domain`
  model existed even though the table did in Postgres. Fixed by adding one.
- **Login endpoint JSON vs OAuth2 form mismatch**: Swagger's Authorize button
  expects OAuth2 form data, not JSON. Fixed by switching to
  `OAuth2PasswordRequestForm`.
- **`/quests/difficulty` returned 422**: shadowed by `/{quest_id}`. Fixed by
  declaring fixed-path routes before the parameterised one.
- **`PUT /quests/{id}` returned a raw `500`, not a clean `400`/`422`** on
  invalid input (bad `domain_id`/`difficulty`). **Known gap, deferred to
  Week 30 (testing/security/input validation).**

## Known, intentionally deferred gaps

- **Quest `prerequisites` are stored but not enforced** at completion time —
  needs real completion-history tracking, not just "last 24h."
- **Quest completion's 24h "already completed" check doubles as a
  pseudo-prerequisite check**, which isn't actually correct.

## Process/security notes

- **A real DB password was committed in an earlier version of this file**
  (commit 9c8c0ec). Redacted now. It remains in Git history, so it is treated as
  compromised and must be rotated (TODO: confirm rotated). `.env` itself is gitignored.
  *Lesson: never write real credentials in docs, logs, or chat.*
- **A commit (`beeb4ad`) was titled "Add DEVLOG.md" but the file itself was
  never actually created** — the evidence engine files got committed under
  that message, but DEVLOG.md was missing until a later commit fixed it.

---

*This file is updated as new issues are found and fixed. Add new entries at
the top of the relevant section, dated, as the project continues.