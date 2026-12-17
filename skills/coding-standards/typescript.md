# TypeScript and JavaScript

These rules add to the core rules in [SKILL.md](SKILL.md) for TypeScript, and for JavaScript that runs outside ServiceNow, such as Node scripts and browser code.

## Formatting

- Semicolons end every statement.
- A trailing comma after the last item of an object, array, or parameter list that spans several lines.
- Use the project's module type. ES modules (`import` and `export`) by default. A `.cjs` file uses `require`.

## Variables and types

- `const` by default, and `let` only when the value changes. Never `var`.
- Turn on `strict` in `tsconfig.json`. No `any`. Use `unknown` and narrow it, or name the type.
- Use `interface` for the shape of an object, and `type` for unions and other combinations.
- Give an exported function its parameter and return types. Let TypeScript work out the types of local variables.
- Use `??` for a default when `0`, `false`, or `''` are valid values, and `?.` to read through something that can be missing.

## Functions

- A top-level function is a named `function` declaration. Callbacks are arrow functions.
- Use `async` and `await` instead of chains of `.then()`. Never leave a promise unhandled.
- A module exports what other files use and nothing else.

## Node scripts

- Open with a comment that says what the script does and how to run it, with its arguments.
- Import Node's built-in modules with the `node:` prefix: `import { readFileSync } from 'node:fs';`.
- Find files relative to the script with `import.meta.url`, not the folder it was run from.
- Run another program with `execFileSync` or `spawn` and its arguments as an array. Never build a shell command string from input.
- Exit with a non-zero code when the script fails, with a message that says what went wrong.

## Tests

- New logic gets a test in the project's test runner, such as Vitest or `node --test`.
- Run `npm test`, and `npm run check` where the project has one, before you finish.
