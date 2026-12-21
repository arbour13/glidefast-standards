---
name: time-sheet
description: Builds the user's time sheet from their own work records. Use when the user says "log today", names a day to log, or asks for their time sheet, hours, or time sheet notes for a day or week.
---

# Time Sheet

Build the user's time sheet from what they actually did: hours per time sheet task for each day, and a short note per task to paste into the time sheet's comment.

The user's own setup lives in a private time log repo. Its `CLAUDE.md` holds their tasks, where unclear work goes, and their format. Read it first. Where it differs from this skill, it wins.

To find it, use the path the user's own instructions give. Otherwise look for a `time-sheets` or `time-log` folder anywhere under `~/Projects`, such as `~/Projects/time-sheets` or `~/Projects/<group>/time-sheets`.

## First run

If no time log repo turns up, ask the user whether they have one before setting one up. Then set it up before building anything.

1. Create the repo with a `weeks/` folder and a `CLAUDE.md`. Make it private if it goes to a Git host.
2. Ask in one numbered list:
   1. Your time sheet tasks, named and ordered as the time sheet shows them.
   2. What goes on each task: repos, chats, Slack channels, people, and recurring meetings.
   3. Where unclear work goes: upkeep of your own tools, helping co-workers, internal meetings, training, and anything personal that should stay off.
   4. Whether to keep the format below or change it, and any limit on a task, such as a weekly cap.
3. Check that you can read their calendar, their email, and their Slack. Say what is missing and how to connect it.
4. Write the answers into `CLAUDE.md`: a table of tasks with what goes on each, the rules for unclear work, and the format. Then build the day they asked for.

## Find the work

Everything here is read only. Never send, reply, accept, decline, or change anything.

- **Commits** across `~/Projects` for the day.
- **AI chat activity**, per project. In Claude Code, read the user's messages in `~/.claude/projects`, leaving out subagents. Group messages into runs with gaps of 30 minutes or less, and add 10 minutes at each end. Leave out one-word housekeeping messages sent to many chats at once.
- **Meetings** the user accepted or owns. Leave out declined meetings and personal events. List meetings they never answered and ask which they attended.
- **Email**, sent and received. Email adds to the notes. Only email the user wrote adds hours.
- **Slack**, searching `from:me on:<date>`. The user's own messages count like chat messages, on the task the channel or person belongs to. Leave out chats that are only social.

Use the computer's local time zone for every source.

## Assign the time

- Put each piece of work on its task from the table in `CLAUDE.md`.
- A meeting and work done during it both count, each on its own task.
- Overlapping meetings split the time evenly. So does overlapping work.
- When work doesn't fit any task, ask where it goes, then add the answer to `CLAUDE.md` so you don't ask again.

## Format

Start with this format. Change it when the user asks, and record the change in `CLAUDE.md`.

- **Hours.** Round each task to the nearest whole hour for each day, with a half hour rounding up: 1.1 is 1, 1.5 is 2. Drop anything under 5 minutes.
- **Notes.** One short note per task per day, written as `M/D/YYYY - note`, ready to paste. Write for a manager who isn't technical: say what the work was for in plain words, with no code names, file names, or acronyms they wouldn't know.
- **The week file.** One file per week, `weeks/YYYY-MM-DD.md`, named for the week's first day. Show only the days worked.

```
# Week of <Month D, YYYY>

| Task | Sun M/D | Mon M/D | ... | Total |
|---|---|---|---|---|
| <task> | ... |
| **Total** | ... |

Utilization: <total> hours over 40 is <percent>.

## Notes

### <task>

- 12/1/2026 - The comment for that day.
```

## Each day

When the user says "log today" or names a day:

1. Build that day and add it to the week's file.
2. Give the hours and notes to enter.
3. Ask, in one numbered list, about what you couldn't see or place: calls, unanswered meetings, access issues, and work that might be personal.
4. Before they submit, flag hours that look like they are on the wrong task.
5. Commit and push only when the user says the day is done.

When the user says they entered different hours than the file shows, change the file to match. The file is the record of what they submitted.
