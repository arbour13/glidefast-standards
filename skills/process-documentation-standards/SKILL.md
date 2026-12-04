---
name: process-documentation-standards
description: How to document a client business process and draw its diagram. Use when turning workshop notes into a process document, drafting a current or future state process, or making a process diagram.
---

# Process Documentation Standards

The section list and diagram conventions below are a proposal until the COE confirms the template.

In our Delivery Methodology, the BPC owns the process documents and delivers them with training before go-live. Write a process document that the client's process owner can read and sign off on, without ServiceNow knowledge. Follow the writing-standards skill for wording.

## Before you write

Work only from what you're given: workshop notes, recordings, or existing documents. Don't invent steps, roles, or rules. Mark gaps as \[to be confirmed\] and list them as questions.

## Sections

1. Purpose: what the process achieves, in one or two sentences. Name the audience in the first line.
2. Scope: where the process starts and ends, and what's out of scope.
3. Roles: each role and what it does in the process. Use role names, not people's names.
4. Process steps: numbered, one action per step, each starting with the role: "The Service Desk Agent assigns the Incident."
5. Decision points: each decision, its options, and where each option leads.
6. Exceptions: what happens when something goes wrong or a step is skipped.
7. Business rules and SLAs: timings, approvals, and policies the process must follow.
8. Diagram.
9. Open questions.

## Diagram conventions

- Draw it as text the reader can edit, such as Mermaid, not a picture.
- One lane per role. Steps are boxes, decisions are diamonds, and start and end are rounded.
- Use the same step wording as the numbered list, so the two match.
- Trace every step and connection against the notes before you hand it over. Don't add steps the notes don't support.

## Standards

- Capitalize ServiceNow record types: Incident, Change, Request.
- Current state and future state are separate documents, or clearly separate sections.
- No ServiceNow configuration detail here. That belongs in the technical design.