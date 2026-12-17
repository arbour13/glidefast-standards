---
name: coding-standards
description: Coding standards for every language. Use when writing, reviewing, or fixing code of any kind, including ServiceNow scripts (Script Include, Business Rule, Client Script, UI Action, ACL, Scripted REST API, Scheduled Job, Fix Script, background script), portal CSS and SCSS, widget templates, TypeScript, JavaScript, Node scripts, Svelte, or Python.
---

# Coding Standards

Write code to these standards. The rules below hold in every language. Then read the file for the language you're working in:

| Working in | Read |
| --- | --- |
| JavaScript, on a ServiceNow instance or outside it, such as Node scripts | [javascript.md](javascript.md) |
| TypeScript | [javascript.md](javascript.md), then [typescript.md](typescript.md) |
| CSS and SCSS, including portal themes | [css.md](css.md) |
| HTML, including widget templates | [html.md](html.md) |
| Svelte components | [svelte.md](svelte.md), with the TypeScript, HTML, and CSS files |
| Python | [python.md](python.md) |

When a rule doesn't cover a case, follow the existing code in the project, and ask before guessing. A project's own written rules win over these.

## Formatting

- Single quotes for strings. A format that requires double quotes, such as JSON or an HTML attribute, keeps them.
- Two-space indent. Python uses four, its own standard.
- Braces on every block, even a one-line `if`, with the body on its own line, in every language that has them.
- Declare and assign on one line.
- Each object property on its own line.
- Every file ends with exactly one newline after its last line. Editors and formatters add it by default; a project's `.editorconfig` sets `insert_final_newline = true` so they agree.

## Blank lines follow statement shape

Statements of the same shape sit together, and one blank line separates groups of different shapes. Plain assignments are one shape. A run of calls of the same kind is one shape. `return` and each `if`, `for`, `while`, or `try` block are their own shape.

```javascript
const name = user.name;
const email = user.email;

validateUser(name, email);

if (!email) {
  return null;
}

return createAccount(name, email);
```

## Names

- Names say what something is for. Never a bare `x`, `tmp`, or `rec`, or an abbreviation a reader has to guess.
- Well-known abbreviations are fine. Write one as a word: capital first letter, the rest lowercase, even at two letters: `sysId`, `userId`, `getHtml`, `XmlParser`, `ApiClient`. At the start of a camelCase name it is all lowercase: `idList`, `htmlContent`.
- A platform's or library's own names keep their spelling: `gs.getUserID()`, `innerHTML`, `sys_id`.
- Variables and functions are camelCase. Classes, types, and components are PascalCase.
- A constant, a fixed value declared with `const` at the top of a file or class, is all caps with underscores: `MAX_RETRIES`. A `const` that holds a value worked out as the code runs stays camelCase. ES5 has no `const`, so a constant there is a camelCase `var`.
- Python's own naming, snake_case, holds in Python. See [python.md](python.md).
- Store a result you use more than once in a well-named variable instead of working it out again.

## Statements

- Prefer `forEach`, `map`, and `filter` for arrays. When you touch a `for` loop that one of them can replace, convert it. Keep a `for` loop where the code must stop early, `await` each step in turn, or step through something that isn't an array, such as a GlideRecord.
- A ternary is fine for a small expression that chooses a value. Prefer `if` and `else` for anything more, and never use a ternary for control flow.
- No terse tricks, such as `!!value`. Write the explicit check.
- An anonymous function written with `function` has a space before its brackets: `function (`.
- In JavaScript and TypeScript, use `===` and `!==`, never `==` or `!=`.
- Template literals are fine in ES6 and later. In ES5, join strings with `+`.

## Comments

- Few comments. Where a comment would say what a block does, extract a function whose name says it.
- Keep a comment only for a reason the code can't show, such as a platform quirk, in one plain line.
- No dates, names, ticket numbers, or change history in comments. Git keeps the history.

## Safe code

- Validate input at the start of every function, and check a value exists before you use it.
- Wrap only the call that can really fail in `try` and `catch`. Never leave a `catch` empty. Log the error with context, then throw or handle it.
- No passwords, tokens, or keys in code. Read them from a credential store, a file outside the repo, or the environment.
- No values that differ between environments, such as hosts, ids, or people, written into code. Read them from configuration.
- Never build a query, a command, or code from user input. Pass input as a value.

## Before you finish

- Every rule above and in the language's file holds.
- Run the project's tests and checks, such as `npm test`, `npm run check`, or its linter, and fix what they report.
