# From Google Sheets to MySQL: a safe plan
## Where you are now
Apps Script + Google Sheets is a good first backend: free, no server to run, and fast to change. It suits hundreds to a few thousand learners. MySQL is for when you need heavier reports, faster queries, many more users, or payments.

## Stage 1: Snapshot copy (what the notebook does)
`colab/sheets_to_mysql.ipynb` reads every tab through Apps Script (`colabExport`, protected by `COLAB_SECRET`), cleans it, and loads it into 13 MySQL tables. It can be run again at any time. It updates rows, never duplicates them, and never deletes. The first run is a dry run that writes nothing.

## What you need
- A MySQL (or MariaDB) server that Colab can reach over the internet: a managed MySQL service from a cloud provider, or your own server. Many shared web hosts only allow local connections, so check first.
- TLS on, a strong password, and a user that can only touch this one database. Do not open the database to everyone without TLS.
- Credentials go only in Colab Secrets. Never in Apps Script, GitHub or the website files.

## Steps
1. Create an empty database (utf8mb4) and a limited user.
2. In Colab add the secrets listed at the top of the notebook.
3. Run all cells with `DRY_RUN = True`. Read the report (rows ready, rows rejected).
4. Set `DRY_RUN = False`, run again, and read the verification table.
5. Download the backup JSON if you want it, then delete it.

## Stage 2: Keep MySQL fresh
Run the notebook on a schedule (for example weekly) for reports. Treat MySQL as a read-only copy while Sheets is still the live database.

## Stage 3: Move the live backend (later)
Signs it is time: Apps Script quota errors, pages slower than about 2 seconds, thousands of active learners, or a need for payments or real-time features.
1. Build a small API (Node or Python) on MySQL that offers the **same action names and replies** as `Code.gs`: getModules, getTestimonials, getOutcomes, getTrainers, getQuestions, getSettings, getVersion, login, enroll, getNotes, saveProgress, scoreAnswer, saveNote, deleteNote, uploadImage, adminUnlock, adminData, listUsers, setStatus, createSession. The website then only needs a new `API_URL`.
2. Test it with a copy of the data.
3. Cut over: announce a short pause, stop writes in Apps Script, run the notebook one last time, verify counts, switch `API_URL`.
4. Keep the Sheet as a read-only backup for about 30 days.

## Know the limits
- Rows deleted in the Sheet are not deleted in MySQL.
- Module titles are used to link tables (enrollments, practice). Renaming a module in the Sheet makes old rows point at the old title. Prefer adding a new module over renaming one that has learners.
- Google Sign-In stays the login method on a new backend; you keep verifying the Google ID token on the server.
