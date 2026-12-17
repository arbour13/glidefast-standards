---
name: technical-documentation-standards
description: How to write a ServiceNow technical design document. Use when drafting, outlining, or reviewing a technical design for a client build.
---

# Technical Documentation Standards

The section list below is a proposal until the COE confirms the template.

In our Delivery Methodology, the Architect owns the technical documentation, with TCs and BPCs contributing, and it becomes the as-built technical document delivered before go-live. Write a technical design that a developer who wasn't in the room can build from, and that the client's administrator can maintain later. Keep it current as the build changes, so the as-built version is an update, not a rewrite. Follow the writing-standards skill for wording.

## Before you write

Ask for anything you don't have: the requirement or story, the client's ServiceNow release, scoped or global, the tables involved, integrations, and any client standards. Don't invent requirements, table names, or field names. Mark anything unknown as \[to be confirmed\].

## Sections

1. Overview: what's being built and why, in a short paragraph. Name the audience in the first line.
2. Requirements: the stories or requirements this design covers, by number.
3. Out of scope: what this design doesn't cover.
4. Design decisions: each choice with the options considered and why this one. Prefer configuration over code, and out-of-the-box over custom.
5. Data model: new and changed tables and fields, with type, reference, and purpose.
6. Logic: each Business Rule, Script Include, Flow, and Client Script, with when it runs and what it does. All scripts follow the javascript-standards skill.
7. User interface: forms, lists, portal pages, and widgets. Styling follows the css-standards and html-standards skills.
8. Security: roles, ACLs, and which data each role can see and change.
9. Integrations: the other system, the direction, the method, the authentication, and error handling.
10. Notifications.
11. Testing: how each requirement is tested, including no records, no access, and large volumes.
12. Deployment: update sets or app versions, in order, with any manual steps.
13. Upgrade impact: anything that touches out-of-the-box records.
14. Open questions.

Leave out a section that doesn't apply, and say so in one line.

## Standards

- Use tables for data models, roles, and anything compared across rows.
- Write names exactly as they'll appear on the instance.
- No client name or data in examples you'd reuse elsewhere.
- Check every platform claim against ServiceNow documentation for the client's release.