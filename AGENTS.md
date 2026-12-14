# Exam Notes Blog: four subjects, one exam day, 10 Jan

Weekly study notes for four subjects, written from lecture PPTs, assignments, PYQs and notes, and published as a GitHub Pages blog.

## Where things live

| Folder | What it holds |
|---|---|
| `sources/<subject>/week-NN/` | raw material the user drops in (never edited, never published) |
| `subjects/<subject>/` | the published notes: `week-NN.md`, plus `pyq.md` and `mistakes.md` |
| `_shared/` | factory: note style, subject priority |
| `_templates/` | blank starters: a new week note is a copy |
| `_tools/` | `links.py` checks every link resolves |

## Route by what just happened

| If | Go to | Then stop at |
|---|---|---|
| user drops sources for a week | [CONTEXT.md](CONTEXT.md) | the user reads the note |
| user shares PYQs | [CONTEXT.md](CONTEXT.md), PYQ step | the user checks the answers |
| asked for status | `grep -rh '^status:' subjects/` | report counts per subject |
| asked what to study next | [_shared/priority.md](_shared/priority.md) | the plan |

## The one rule

A week note is not `done` until the user has read it and passed the self-check questions at its end.
