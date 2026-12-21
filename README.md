My Google Sheet https://docs.google.com/spreadsheets/d/1w4d2PWsPRBa3lB19NKBw62-rRQlMMZn-TRgUQogwvuY/edit?gid=0#gid=0

# Mind Ignite Academy: STEM to AI training page
Static site: HTML, CSS, Tailwind (CDN), vanilla JS. No build step.

## Put it live on GitHub Pages
1. Create a GitHub repo and push this folder to `main`.
2. Settings > Pages > Source: **GitHub Actions** (the workflow in `.github/workflows/pages.yml` deploys it).
3. Your page appears at `https://<username>.github.io/<repo>/`.
4. Repo "About" box: add description and topics `stem`, `ai`, `education`, `training`, `tailwindcss`.

## Module metadata: `data/modules.json`
Each module has: id, title, subject, summary, level, audience, duration, format, prerequisites, outcomes, tools (name + live GitHub Pages URL), liveUrl.
The page builds the three module buttons from this file and also writes schema.org `Course` JSON-LD for search engines.
Replace `[Duration]` with real values. Review outcomes and prerequisites.

## Testimonials: `data/testimonials.json`
Five buttons: Students, Teachers, Principals, Chairman, Vice Chancellor.
Add real testimonials only, with permission, and set `"consent": true`. Entries without consent are never shown. Empty groups show a "Share your experience" prompt.

## Local preview
Data loads with `fetch`, so use a server: `npx serve .` (double-clicking index.html will not load the data).

---
# SaaS backend: Google Workspace + Apps Script + Colab
Architecture: GitHub Pages (frontend) -> Apps Script web app (API, auth, email, calendar) -> Google Sheets (database) <- Google Form (registration). Colab is a notebook worker for analytics/grading.

## Setup (about 30 minutes)
1. **Sheet**: create a Google Sheet, copy its ID from the URL.
2. **Form**: create a Google Form with these exact question titles: `Full name`, `Email`, `Role` (dropdown: Student, Teacher, Principal, Chairman, Vice Chancellor), `Institution`, `Level`, `Consent` (dropdown: Yes / No, with a privacy sentence). Copy the Form ID and the share link.
3. **Apps Script**: script.google.com > New project. Paste `apps-script/Code.gs`; enable "Show appsscript.json" in Project Settings and paste `apps-script/appsscript.json`.
4. **Script Properties** (Project Settings): `SHEET_ID`, `FORM_ID`, `CLIENT_ID` (step 6), `ADMIN_EMAILS` (comma list), `COLAB_SECRET` (a long random string).
5. Run `setup()` once and accept permissions (creates sheets and the form trigger). Then Deploy > New deployment > Web app > Execute as **Me**, access **Anyone**. Copy the `/exec` URL.
6. **Google sign-in**: console.cloud.google.com > APIs & Services > Credentials > OAuth client ID (Web). Authorized JavaScript origin: `https://<username>.github.io`. Put the client ID in Script Properties and `js/config.js`.
7. Fill `js/config.js` (API_URL, CLIENT_ID, FORM_URL), push to GitHub.
8. **Colab**: open `colab/mind_ignite_worker.ipynb`, add secrets `MI_API_URL` and `MI_COLAB_SECRET`, run the cells.

## How login works
Register via the Form -> row added as `pending` + emails sent -> an admin clicks Approve in the account panel -> user signs in with Google; the server verifies the ID token (audience, expiry, verified email) on every request. No passwords are stored. Tokens last about an hour, then the user signs in again.

## Limits to know
- Apps Script quotas apply (daily emails, runtime, URL fetches). Google Sheets suits hundreds to a few thousand learners, not millions.
- Colab sessions are temporary; it is not an always-on API.
- The Apps Script URL is public by design. Security comes from token verification and the `COLAB_SECRET`. Never put the secret in front-end files.
- You are responsible for consent, privacy and data-protection rules for student data (especially minors).

---
# Your data lives in Google Sheets (you are the only data manager)
All SaaS metadata is stored in **your private Google Sheet**. Edit the sheet and the website updates (cache clears on edit, otherwise within 5 minutes). Run `setup()` once to create and fill these tabs:

| Tab | What it holds | You edit it to |
|---|---|---|
| Modules | id, order, title, subject, summary, level, audience, duration, format, prerequisites, outcomes, tools, liveUrl, published | Add or change modules. Outcomes separated by ` | `. Tools written as `Name::https://url` separated by ` | `. Untick `published` to hide. |
| Testimonials | group, name, role, institution, quote, consent, published | Add real testimonials. Shown only when **both** consent and published are ticked. Groups: students, teachers, principals, chairman, vc. |
| Settings | siteName, tagline, owner, contactEmail, formUrl, privacyUrl, version | Change site details and the registration Form link. |
| Users | Registered people, role, status | Approve (status = active) in the sheet or in the website admin panel. |
| Enrollments, Results, Sessions | Activity records | Read, audit, export. |

## Keep it yours alone
- Do not share the Sheet with anyone. You (the owner) are the only editor; the web app runs as you.
- The public API only returns published modules, consented testimonials and a few Settings values. User rows, enrollments and results need a verified Google sign-in or the Colab secret.
- Only `https://` links are accepted from the sheet.
- Back up with File > Version history, and download a copy (File > Download) regularly.
- `data/*.json` are now only an offline fallback used when `API_URL` is empty.

---
# Auto-sync and the password-protected backend viewer
## Auto-sync (Sheet -> website)
- Every change to your Sheet, form registration, enrollment, approval or Colab result updates a version number in Apps Script.
- The page checks that number every 60 seconds (set `SYNC_SECONDS` in `js/config.js`, minimum 30) while the tab is open and visible. When it changes, modules, testimonials and settings reload and the signed-in learner's account refreshes. The selected tab stays selected.
- Edits you type in the Sheet are caught by the `onSheetEdit` trigger that `setup()` creates (run `setup()` again after updating the code). Changes made by pasting very large ranges or by other scripts may take up to 5 minutes.
- Apps Script has daily quotas. If many visitors keep the page open, raise `SYNC_SECONDS` to 120 or more.

## Admin password button
1. Project Settings > Script Properties: add `NEW_ADMIN_PASSWORD` with a long passphrase (12+ characters).
2. Run `setAdminPassword()` once. The plain password is deleted; only a salted hash is stored.
3. Sign in with your admin Google account (listed in `ADMIN_EMAILS`). In "Your account" click **View backend data (password)**, enter the password, then browse Users, Enrollments, Results, Sessions, Modules, Testimonials and Settings with search, refresh and an "Open Google Sheet" button.
4. Two locks protect it: your Google admin sign-in **and** the password, checked on the server. Five wrong passwords lock the viewer for 15 minutes; an unlocked session ends after 15 minutes or when you close the window.
5. The viewer is read-only. Make changes in Google Sheets.
To change the password, set `NEW_ADMIN_PASSWORD` again and re-run `setAdminPassword()`.

---
# Digital notes: session instructions with to-dos, links and images
- Signed-in learners see a **Session instructions** section: a to-do checklist (their ticks are saved per person), links and images. Notes set to a module show only to learners enrolled in it; "All sessions" notes show to everyone signed in.
- You (admin) get a **New note** button and **Edit** on every note. Fields: title, who sees it, instructions, to-do lines, links (`Label :: https://...`), images (https links or upload) and a Published checkbox. Drafts are visible only to you.
- Everything is stored in your Sheet: tab **Notes** (content) and **NoteProgress** (each learner's ticks). You can also edit the Notes tab directly: `items` and `images` are separated by ` | `, links are `Label::https://url | Label2::https://url2`.
- **Image uploads** are resized in the browser (max 1200 px, JPG) and saved to a Drive folder "Mind Ignite Notes Images" as "anyone with the link can view", so learners can see them. Do not upload photos of students or private documents. Re-run `setup()` and approve the new Drive permission after updating the script.
- Only `https://` links and images are accepted. Notes sync automatically like the rest of the site.

See **CUSTOMIZE.md** for every line to change to make this your own training page, and a checklist for when modules do not show.

---
# Images, metadata code, live buttons and the database button
- **Module image**: Modules sheet column `image`. **Testimonial photo**: Testimonials sheet column `photo`. Both need an `https://` link. Run `setup()` once to add the new columns to your existing sheets.
- **Get an image link**: open "My database", unlock, use "Upload an image", then copy the link into the Sheet cell. Do not upload photos of people without their permission.
- Each module shows a picture, a metadata table, green **Live** buttons for every tool, and a **Metadata code (JSON-LD)** box with a Copy button. The same code is added to the page for search engines.
- **My database (password)** button: in the footer and in your account panel. It asks for your Google admin sign-in, then your password, then shows every tab including Notes, NoteProgress and a Notes summary.

---
# Outcomes with pictures, hero spacing
- **What each group gains** now comes from the **Outcomes** tab of your Sheet: order, key, audience, label, text, image, published. Paste an `https://` image link in `image`, or leave it empty to show a built-in illustration. Run `setup()` once to create the tab.
- The empty testimonial message also shows a picture (an illustration for each role: students, teachers, principals, chairman, vice chancellor).
- The hero buttons, photo and the 3 / 4 / 1 stats card now use consistent spacing on desktop and phone.

---
# Trainers with full photos, and spacing
- **Trainers** now come from the **Trainers** tab of your Sheet: order, name, subject, bio, image, fit, published. `image` is an `https://` link to a portrait photo (upload through "My database" to get one). `fit` = `cover` fills the frame; `contain` shows the whole photo with nothing cropped. Untick `published` on mentor rows you do not need. Run `setup()` once to create the tab.
- Photos show as full rectangles (3:4 portrait), not circles.
- Hero: the buttons and the stats card now sit inside the blue area, with blue space around them and below, before the white page begins. The final "Ready to start?" box has a clear gap between its white fill and the blue ring.

---
# AI Trainer (practice room)
Open `trainer.html` (also linked in the menu and in "Your account"). A learner picks a module, reads a question, speaks (or types) an answer, presses **Stop & score**, and gets a score out of 5, what worked, what to improve and a model answer. The overall score averages the answered questions.
- **Questions** live in the **TrainerQuestions** tab: module, id, order, question, keywords, rubric, published. Keywords and rubric stay on the server and are never sent to the browser.
- **Scores** are saved in the **Practice** tab (also visible in "My database").
- **AI scoring**: in Apps Script > Project Settings > Script Properties add `ANTHROPIC_API_KEY` (from console.anthropic.com). Optional `AI_MODEL` (default `claude-haiku-5-5`). Without a key the trainer still works with a simple keyword check, labelled "Basic keyword check".
- **Cost and privacy**: each score is one paid API call, so the server limits each learner to 40 answers per 6 hours. Answer text is sent to the AI provider. The page warns learners not to include personal details; get consent from parents or schools for minors as your local rules require.
- Without sign-in (or without `API_URL`) the page runs in **demo mode** with the built-in questions in `trainer.html`.
- Speech recognition works in Chrome and Edge. Typing works in every browser.

---
# Check, export and grow
- **Health check**: in Apps Script run `healthCheck()` and read View > Logs. Fix every line that starts with `FIX`.
- **Privacy**: `purgeOldPractice(180)` deletes AI Trainer answers older than 180 days.
- **MySQL**: see `docs/MYSQL_MIGRATION.md` and the notebook `colab/sheets_to_mysql.ipynb`. Your app keeps running on Apps Script; MySQL starts as a copy.
- **Plan**: `docs/ROADMAP.md`. **Privacy notice template**: `docs/PRIVACY_TEMPLATE.md`.
