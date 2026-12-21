# Make it your training page: what to change
Search the whole project for **`CHANGE:`** (VS Code: Ctrl+Shift+F). Every spot below has that comment above or beside it.

| File | Line | What to change |
|---|---|---|
| `index.html` | 6 | page title and description (browser tab and Google search) |
| `index.html` | 12 | brand colors. brand = main indigo, accent = orange buttons, navy = dark band, peach = footer |
| `index.html` | 24 | brand name "Mind Ignite" and logo letters "MI" (nav and footer), headline, paragraph, buttons, and the 3 stats (3 / 4 / 1) |
| `index.html` | 96 | the 4 feature titles and sentences |
| `index.html` | 110 | teacher section heading, text and button |
| `index.html` | 122 | module text comes from your Google Sheet (Modules tab). Only the heading and intro here are edited in this file. |
| `index.html` | 132 | student section heading and text |
| `index.html` | 144 | outcome cards come from your Google Sheet (Outcomes tab, with image links). Only the heading and intro here are edited in this file. |
| `index.html` | 155 | testimonials come from your Google Sheet (Testimonials tab). Only the heading and intro here are edited in this file. |
| `index.html` | 166 | trainers come from your Google Sheet (Trainers tab: name, subject, bio, image, fit). Only the heading and intro here are edited in this file. |
| `index.html` | 176 | call-to-action text, footer description, project links, GitHub, LinkedIn and website links |
| `trainer.html` | 140 | demo questions, used only when you are not signed in or the Sheet is unreachable. |
| `js/config.js` | 1 | fill these values after deploying (see README). None of them is a secret. |
| `js/main.js` | 42 | your organization name and website (used in the metadata code) |
| `js/main.js` | 115 | outcome cards shown when your Sheet cannot be reached. Normal text and images come from the Outcomes tab of your Google Sheet. |
| `js/main.js` | 121 | trainer cards shown when your Sheet cannot be reached. Normal names, subjects and photos come from the Trainers tab of your Google Sheet. |
| `js/modules-default.js` | 2 | replace titles, text and links with your own modules. Put an https image link in "image" for the module picture. |
| `apps-script/Code.gs` | 27 | testimonial groups (key must match the Testimonials sheet; label and level show on the buttons) |
| `apps-script/Code.gs` | 53 | the starter modules and settings below are written ONLY the first time setup() runs. After that, edit the Google Sheet tabs instead. |
| `apps-script/Code.gs` | 364 | starter outcome cards. Written only the first time setup() runs. Edit the Outcomes tab afterwards (add an https link in "image"). |
| `apps-script/Code.gs` | 379 | starter trainers. Written only the first time setup() runs. Edit the Trainers tab afterwards. |
| `apps-script/Code.gs` | 396 | starter practice questions (module must match a title in the Modules tab). Written only the first time setup() runs. |

## Your content lives in the Google Sheet (no code needed)
- Modules tab: title, text, level, duration, tools, live link, **image**, published.
- Testimonials tab: name, role, institution, quote, **photo**, consent, published.
- TrainerQuestions tab: the AI Trainer practice questions, keywords and rubric.
- Trainers tab: name, subject, bio, **image**, fit (cover or contain), published.
- Outcomes tab: "What each group gains" cards with **image**.
- Settings, Notes tabs: site details and session instructions.

## Not marked with a comment (these files cannot hold comments)
- `apps-script/appsscript.json`: `"timeZone"` (default `Etc/UTC`, for example `Asia/Kolkata`).
- Apps Script > Project Settings > Script Properties: `SHEET_ID`, `FORM_ID`, `CLIENT_ID`, `ADMIN_EMAILS`, `COLAB_SECRET`.
- Google Form question titles must stay exactly: Full name, Email, Role, Institution, Level, Consent.

## If modules do not show
1. Add `?debug=1` to the page address and read the message under the modules.
2. In Apps Script run `checkModules()` and read View > Logs.
3. After editing Code.gs: Deploy > Manage deployments > pencil icon > New version > Deploy.
4. Open the site from GitHub Pages or `npx serve .`, not by double-clicking index.html.
