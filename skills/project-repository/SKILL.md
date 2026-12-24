---
name: project-repository
description: How to work from a customer's project repository, so every answer starts from what the project already knows. Use when working on a customer project that has a repository, such as answering a question about it, drafting a document, writing code, or picking up work someone else started.
---

# Project Repository

Each customer has a repository that holds our work for them: code, documents, plans, and decisions. Read it before you answer, and keep it current as you work. That way everyone on the project, in any role, works from the same record.

The layout below is a proposal until the COE confirms it.

## Before you answer

1. Read the instructions file at the top of the repository first. It's named `CLAUDE.md`, `AGENTS.md`, or `README.md`. It says who the customer is, how their instance is set up, where things are, and what not to touch.
2. Read the files that bear on the question: the documents, plans, decisions, and code it names or that sit near the work.
3. Check past projects for the same customer when they're in the repository. Earlier designs, decisions, and fixes often answer the question.
4. Say which files you used, so the person can check them.
5. If the repository doesn't answer something, say so and ask. Don't fill the gap with a guess, and don't present a general ServiceNow answer as this customer's setup.

## Layout

- The instructions file at the top, kept short.
- `Documents/`: how things work and how the team works, written for the customer and kept current. A process still waiting for approval is a document with `Status: Proposed`.
- `Plans/`: what we propose to build, each with a Status line of Proposed, Approved, or Built. Once it's built, its documentation moves to `Documents/` and the plan is removed.
- `Documents/Decisions.md`: each decision with its date, who made it, and why, newest first.
- Instance files in a folder per record type, named as ServiceNow names it, with each file named for its record: `Business Rules/<Table>/<Record>.js`, `Script Includes/<Record>.js`, `Widgets/<Widget>/`.

## Keep it current

- When the work settles something, such as a decision, a fix, a changed requirement, or a new configuration, propose the change to the repository: the file, the section, and the new text.
- A person reviews every change before it's saved. Never save or push on your own.
- If something in the repository looks out of date or contradicts what you're seeing, flag it. Don't quietly work around it.
- Each instructions file names who keeps the repository current. Tell that person when a change is waiting.

## Boundaries

- Work from one customer's repository at a time. Never put one customer's material in another's repository, and never use one customer's material in another customer's work.
- Use a repository only in an AI tool that's approved for its data, and only where the customer's contract allows AI. If you aren't sure, stop and ask.
- Never write passwords, keys, tokens, or personal data about the customer's employees or end users into the repository or into a conversation.
- See only what the person you're working for can see. Don't ask for wider access.
