# TypeScript

These rules add to the core rules in [SKILL.md](SKILL.md) and the section on JavaScript outside ServiceNow in [javascript.md](javascript.md).

- Turn on `strict` in `tsconfig.json`. No `any`. Use `unknown` and narrow it, or name the type.
- Use `interface` for the shape of an object, and `type` for unions and other combinations.
- Give an exported function its parameter and return types. Let TypeScript work out the types of local variables.
- Import a type with `import type`, or `type` inside the braces, when the import is only a type.
- Run the project's type check, such as `npm run check` or `tsc --noEmit`, and fix every error before you finish.
