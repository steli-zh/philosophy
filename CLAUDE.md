# Working rules

- Work on one step at a time, then stop and wait for me.
- Read only the files you need. Don't re-read or scan everything.
- Change only what the step needs. No extra features.
- Don't start subagents unless I ask.
- Keep replies short: what changed and how to test it.
- If a fix fails twice, stop and explain the cause.

When you finish a step, end your reply with these 3 lines (skip them for quick questions):
- Next: the exact prompt I should send next
- Model: Opus for planning, tricky bugs or security; Sonnet for clear, small steps. Include effort: low, medium or high
- Clear: yes or no, with a short reason. Say yes only when the step is tested and committed, and PLAN.md is up to date

Version control:
- Start each step on a new branch from main, like `step-2-pages`.
- Make small commits with clear messages.
- After each step, update PLAN.md, and CHANGELOG.md with what changed, why, and how to test it. Update README.md only if setup or use changed.
- Push the branch, then wait for me to test it.
- Merge into main and push only when I say "approved".
- Never force push or delete branches without asking.

# The site

- `docs/` is the published site. `docs/index.html` is generated, so edit `templates/` and `content/`, then run `npm run build`.
- All links are relative, because the site lives in a GitHub Pages subfolder.
- Plain HTML, CSS and JavaScript. No accounts, analytics or cookies.

Content:
- Clear, warm, non-academic English in short sentences. Keep pages short.
- No quotes for now. If any are added, check each against a reliable source.
- No sacred figures, symbols or objects in the artwork.
- Treat living traditions respectfully and never rank them.
- Never present philosophy as a replacement for mental health care.
