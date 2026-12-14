# Software Testing: how week notes are written for this subject

This file overrides the general template in [_templates/week-note.md](../../_templates/week-note.md) for Software Testing only. Everything else in the root [CONTEXT.md](../../CONTEXT.md) still applies.

Week 1 was written before this rule and stays as it is.

## Inputs
- Primary (the user studies from these): `sources/software-testing/ebook-weeks-1-4.pdf` and the lecture PPTs in `sources/software-testing/week-NN/`
- The user's own notes: `sources/software-testing/week-NN/*.excalidraw` (text plus pasted screenshots)
- Reference: [_shared/note-style.md](../../_shared/note-style.md)

## Rules
1. **Follow the ebook's section order and numbering** for the week (e.g. 2.1, 2.1.1, ...). If the user's notes place a topic in this week that the ebook puts elsewhere, keep it in this week and say so.
2. **Everything in the user's notes appears in the note, without exception.** Their own written points go in a `{: .my-notes}` box or in the body; their screenshots are rewritten as text (never published as images: the repo is public).
3. Beyond their notes, add whatever else is important for the exam (the user asked for this). This replaces the root rule of marking content as `(outside sources)`.
4. Topics the user marked with `??` get the fullest explanation and a step-through diagram.
5. Use the ebook's box types as callouts: `.definition`, `.intuition`, `.remember`, `.exam-tip`, `.quiz-trap`, `.memory-trick`, `.worked`. Use `.check` (shown as "Ebook vs slides") where the ebook disagrees with the slides or gets an answer wrong, and give the correct version.
6. Where the slides and the ebook disagree, the slides win.
7. End each week with, in order: Quick revision, Most important quiz points, How it is asked (PYQ patterns), Self-check.
8. Step-through diagrams use `assets/js/graph-demo.js` (config format at the top of that file).

## Check
Same as the root contract: the user reads the note and passes the self-check before `status: done`.
