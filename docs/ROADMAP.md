# Mentor roadmap for Mind Ignite
## Now: launch safely (this month)
- [ ] Run `healthCheck()` in Apps Script until there are no FIX lines.
- [ ] Add a real privacy notice (start from `docs/PRIVACY_TEMPLATE.md`) and link it in Settings > privacyUrl.
- [ ] Test the full path with 3 real accounts: register, approve, sign in, enroll, practice, notes.
- [ ] Add real module images, trainer photos and at least one real testimonial (with consent).
- [ ] Back up the Sheet (File > Version history, and a monthly download).
## Next: learn from users (1 to 3 months)
- [ ] Watch the Practice and Notes summary tabs. Improve weak questions.
- [ ] Run `sheets_to_mysql.ipynb` once as a dry run to see your data quality.
- [ ] Add `ANTHROPIC_API_KEY` if you want AI feedback. Watch the cost.
- [ ] Schedule `purgeOldPractice()` monthly.
## Later: grow
- [ ] Load into MySQL on a schedule, build reports.
- [ ] Decide on a MySQL-backed API when you see the signs in `docs/MYSQL_MIGRATION.md`.
- [ ] Add payments, certificates and a trainer dashboard only when learners ask for them.
