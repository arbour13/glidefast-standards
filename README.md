# Standards

Writing and code standards for my work. Where a repo has its own standards, the repo wins.

## Writing

- American spelling for GlideFast's own material and American clients. A client outside the US gets its own spelling, such as British for a UK client.
- Oxford comma.
- No em or en dashes.

## Code style

The repo decides JSDoc, how Glide objects are named, and when ternaries are fine, since repos differ on those.

- Single quotes.
- 2-space indent.
- Braces on every block, with the body on its own line.
- No abbreviations.
- Variables are camelCase. Never all uppercase (`DEFAULT_VALUE`) or snake case (`default_value`), even for constants. Field names like `sys_id` are not variables.
- Declare and assign on one line.
- Each object property on its own line.
- A blank line where the statement shape changes. A run of calls of the same kind is one shape. `return` and each block are their own shape.
- Iterate arrays with `forEach`, `map`, and `filter`.
- Write `function (` with a space for anonymous functions.
- No trailing newline at the end of a code file.

## ServiceNow scripts

- No template literals. Join strings with `+`, so scripts run in ES5 mode.
- No script references a scope name (`x_acme_app`), in property names, table names, or calls. `global.` before a platform API such as `global.GlideQuery` is fine.
- Read fields with `getValue` or `getDisplayValue`. Set them with `setValue`. Never direct field access.
- A true/false field read with `getValue` returns `'1'` or `'0'`, never `'true'`.
- Record functions start with `get`, `create`, `update`, or `delete`.
- Check the result of `insert()` and `update()`, and throw when it is empty.
- Never name a Script Include `Helper`, `Utils`, or similar.