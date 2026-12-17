---
name: fluent-standards
description: Standards for ServiceNow SDK Fluent code. Use when writing, reviewing, or fixing a .now.ts file, such as a table, column, Business Rule, Script Include, widget, ACL, role, or other record defined in Fluent.
---

# Fluent Standards

Write ServiceNow SDK Fluent code to these standards. When a rule here doesn't cover a case, follow the existing code in the project, and ask before guessing. A project's own written rules win over these.

## Formatting

- Single quotes. Two-space indent.
- Each property on its own line, with a trailing comma after the last property of an object that spans several lines.
- Semicolons follow the project. Don't mix the two styles in one app.
- Every file ends with exactly one newline after its last line.

## Files

- Fluent code lives in `src/fluent/`, in files that end in `.now.ts`.
- One record to a file, named for its kind and then the record, so files of one kind sort together: `table-incident-task.now.ts`, `script-include-incident.now.ts`, `widget-toolbar.now.ts`. Small lists of one kind, such as roles, share one file: `roles.now.ts`.
- Import from `@servicenow/sdk/core` only what the file uses.

## Ids

- Give every record that needs one an id named for the record: `$id: Now.ID['script-include-incident']`. Each id is unique in the app.
- Never change an id once the record is deployed. A new id makes a new record and leaves the old one on the instance.
- The SDK keeps each record's sys_id in `src/fluent/generated/keys.ts`. Commit it, and never edit it by hand. A sys_id in code comes from the SDK or the instance, never made up.

## Scope names

- A definition names the scope only where the platform requires it, such as a table's `name` and a Script Include's `apiName`.
- Scripts inside a definition never name the scope. Follow the JavaScript Standards skill.

## Tables

- The exported name matches the table's name: `export const x_acme_app_task = Table({ name: 'x_acme_app_task', ... })`.
- Every table sets `label` and `display`. Every column sets `label`, and a `hint` for anything a user might not understand.
- Set `maxLength` on a string column to the length its values need.
- Choice values are lowercase snake_case, with a label each: `in_progress: 'In progress'`.

## Scripts

- A script field holds ServiceNow JavaScript, which follows the JavaScript Standards skill. Widget templates follow the HTML Standards skill, and styles follow the CSS Standards skill.
- Follow the project on where a script sits. Where it has no rule, keep a long script in its own file and load it with `Now.include()`, so editors and linters read it as JavaScript.
- In a script written inline in a template literal, escape every backtick and every `${` that belongs to the script.

## Changes

- Change the app only in code, never in Studio or on the instance. A deploy overwrites changes made there.
- Define records the app needs to run, such as roles and lookup rows, in Fluent. Content people create on the instance stays data, never Fluent records.

## Before you finish

- Every rule above holds.
- Run the project's build, such as `npm run build`, and fix every error it reports. Run `npm test` where the project has tests.
- Deploy to a personal developer instance or sub-production first, and check the change there.
