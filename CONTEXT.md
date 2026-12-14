# Week note: turn one week of sources into one published note

One job: convert `sources/<subject>/week-NN/` into `subjects/<subject>/week-NN.md`.

## Inputs
- Working (this run): `sources/<subject>/week-NN/` (PPTs, assignments, notes)
- Reference (every run): [_shared/note-style.md](_shared/note-style.md)
- Template: [_templates/week-note.md](_templates/week-note.md)

Do NOT load: other subjects' sources, other weeks, `.claude/`.

## Process
1. If the week folder is empty, stop and say so.
2. If `subjects/<subject>/CONTEXT.md` exists, read it: its rules replace the template and section order below.
3. Copy the template to `subjects/<subject>/week-NN.md`; set `status: draft`.
4. Fill every section from the sources only. Anything not in the sources is marked `(outside sources)`.
5. End with 5-8 self-check questions with answers hidden under `<details>`.
6. After assignments or PYQs arrive, add them to `subjects/<subject>/pyq.md` and tag each with its week.

## Outputs
- `subjects/<subject>/week-NN.md`

## Check
The user reads the note and tries the self-check questions. Pass: set `status: done`. Fail: list what was unclear and revise in place.
