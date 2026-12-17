# JavaScript

These rules add to the core rules in [SKILL.md](SKILL.md) for JavaScript. Scripts on a ServiceNow instance follow the ServiceNow section. Node scripts and browser code follow the section on JavaScript outside ServiceNow, and so does TypeScript.

## ServiceNow

These hold for every server and client script on an instance, including widget scripts.


### Formatting

- Two-space indent, even where ServiceNow's Format Code uses four.
- A blank line before `} else {`.
- Semicolons end every statement.
- Match the JavaScript mode the script runs in. ES5 mode has no `const`, `let`, arrow functions, or template literals. In ES6 and later, use them.

### Blank lines follow statement shape

Creating a GlideRecord is its own shape, and a run of method calls on the same record is one shape.

```javascript
function createFavoriteRecord(userSysId, recordSysId) {
  if (!userSysId || !recordSysId) {
    _throwError('createFavoriteRecord', 'userSysId and recordSysId are required.');
  }

  var favoriteGr = new GlideRecord('sp_favorite');

  favoriteGr.initialize();
  favoriteGr.setValue('user', userSysId);
  favoriteGr.setValue('reference_document', recordSysId);

  var favoriteSysId = favoriteGr.insert();

  if (!favoriteSysId) {
    _throwError('createFavoriteRecord', 'The favorite was not created.');
  }

  return favoriteSysId;
}
```

### Names

- A GlideRecord variable is `<table>Gr` (`incidentGr`), or `glideRecord` when the table isn't fixed. GlideAggregate follows suit: `<table>Ga`, or `glideAggregate`. Never a bare `gr`.
- A Script Include name is singular and says what it's about: the bare table noun (`User`) by default, since the scope already says whose it is. In the global scope on a client instance, start it with the client's agreed prefix (`AcmeUser`). Never `Utils`, `Helper`, or similar.
- Record functions are `get...Record`, `create...Record`, `update...Record`, and `delete...Record`. A list is `get...Records`, and a count is `get...RecordCount`.
- No script names a scope, such as `x_acme_app`, in property names, table names, or calls. Read the value from a system property instead. `global.` before a platform API, such as `global.GlideQuery`, is fine.

### Structure

- Wrap every script in a function so its variables can't leak into the shared scope. Keep the wrapper a Business Rule gives you.
- Put logic that more than one script needs in a Script Include, and call it from each one.
- A Script Include uses `Class.create()`, the pattern ServiceNow generates. Public methods come first, with the main entry points at the top and configuration-style methods, such as one that returns a fixed list, last among them. Then all private methods as one block, each with a `_` prefix, in the order of the public methods that call them. `type` is the last property.

```javascript
var IncidentContext = Class.create();
IncidentContext.prototype = {
  initialize: function () {
  },

  getIncidentRecord: function (sysId) {
    this._validateSysId(sysId, 'getIncidentRecord');

    var incidentGr = new GlideRecord('incident');

    if (incidentGr.get(sysId)) {
      return incidentGr;
    }

    return null;
  },

  _validateSysId: function (sysId, functionName) {
    ...
  },

  type: 'IncidentContext'
};
```

- As an alternative, when the project already uses it or the person asks, a Script Include can be a constructor function that returns its public API as an object. The returned object lists public functions alphabetically, with `type` last. The public functions follow the `return`, alphabetically, then the private functions, alphabetically, each with a `_` prefix. Don't mix the two patterns in one project.

```javascript
var IncidentContext = function () {
  return {
    getIncidentRecord: getIncidentRecord,
    type: 'IncidentContext'
  };

  function getIncidentRecord(sysId) {
    ...
  }

  function _validateSysId(sysId, functionName) {
    ...
  }
};
```

- A client-callable Script Include can call a server-side Script Include for its logic instead of holding its own copy.
- Back an advanced reference qualifier with a Script Include that returns an encoded query.

### Data

- Count with GlideAggregate, never `getRowCount()`.
- Use `setLimit(1)` when you only need to know whether a record exists.
- Build complex filters as an encoded query from a list filter, not a chain of `addQuery()` and `addOrCondition()`. Never put user input into an encoded query string. Pass input as a value with `addQuery()`.
- Read fields with `getValue()` or `getDisplayValue()`. Set them with `setValue()`, or `setDisplayValue()` when you have the display value. Never direct access such as `current.state = 3` or `current.caller_id.name`.
- Read a reference's sys_id with `getValue('caller_id')`, never by dot-walking to `.sys_id`.
- Use `getDisplayValue()` instead of naming a table's display field.
- Read a true/false field with `getDisplayValue()`, which returns `'true'` or `'false'`. `getValue()` returns `'1'` or `'0'`.
- Check the result of `insert()` and `update()`, and throw when it's empty.
- Avoid heavy queries on large tables. Precompute the answer when the same lookup runs often.

### On the client

- Use data already on the form first. Push what's known at load through `g_scratchpad` from a display Business Rule.
- Call the server with GlideAjax and the asynchronous `getXMLAnswer()`. Never client-side GlideRecord or `g_form.getReference()`.
- Pass the display value with a reference: `g_form.setValue('assigned_to', userSysId, userName)`.
- Guard `onChange` scripts early and cheapest first: `isLoading`, an empty `newValue`, no change, then values already on the form.
- Use a UI Policy instead of a Client Script to make a field mandatory, read-only, or visible.
- No DOM manipulation. Use `g_form`.

### Errors and logging

- Log and throw through a private `_throwError(functionName, message)` method that prefixes `<ScriptName>.<functionName>:`.
- Log with `gs.info`, `gs.warn`, and `gs.error` at the right level, with values you could debug from. Gate verbose logging behind a system property that's off by default. Don't ship `gs.log` or `gs.print`.
- Re-check critical input on the server. Client validation alone isn't enough.
- No `eval()`.
- No hard-coded sys_ids, names, or people. Look values up, or read them from a system property.

### Business Rules

- Give every Business Rule a condition in the Condition or Filter Conditions field, not in the script.
- Choose the timing for the job: display to pass data to the client, before to change the current record, after to update related records right away, and async for work that can wait.
- Never call `current.update()` in a Business Rule.
- Space the Order values 100, 200, 300. A rule that sets a value runs before a rule that reads it. Keep tightly coupled steps in one rule or one Script Include.
- Hand slow follow-on work to the event queue with `gs.eventQueue()` and a Script Action.

### Security

- Use `GlideRecordSecure`, or check `canRead()` and `canWrite()`, whenever a user's request drives the query: client-callable Script Includes, Scripted REST APIs, and widgets.
- Keep ACL scripts to in-memory checks, such as roles and values on the current record. No queries inside an ACL.
- Keep passwords, tokens, and keys in credential records.

### UI Actions

- Run validation on the client and record changes on the server.
- Always set a condition so the action shows only where it applies.
- After a server action, redirect with `action.setRedirectURL()` and confirm with `gs.addInfoMessage()`.
- Check first whether a UI Policy or Flow does the job with no script.

### Unattended scripts

- Scheduled Jobs process a capped batch per run, or only the records that still need work.
- Fix Scripts are safe to run twice, check state before they write, and log what they changed. Run them on sub-production first.
- Background scripts use `setLimit()` while you develop. Anything that must reach another instance goes in a Fix Script.

### Before you hand it over

- Write a little, test it, and continue. Test on a personal developer instance or sub-production, including no records, no access, and large volumes.
- Every API you don't use daily matches the ServiceNow API reference for the client's release.

### Widgets

- Don't customize or clone an out-of-the-box widget to change how it behaves. A customized widget stops taking upgrades. Make the change in the theme's JS Includes instead.
- A widget's client script is `api.controller = function (...) { };`, and its server script is wrapped in `(function () { })();`.
- A template expression never calls a function that returns a new array or object (`ng-repeat="item in c.getItems()"`). It never settles and throws `infdig`. Compute the list into a property and update it when the data changes.
- A scroll or animation loop never relies on `requestAnimationFrame` alone to finish. Race it against a `setTimeout`.

## Outside ServiceNow

### Formatting

- Semicolons end every statement.
- A trailing comma after the last item of an object, array, or parameter list that spans several lines.
- Use the project's module type. ES modules (`import` and `export`) by default. A `.cjs` file uses `require`.

### Variables

- `const` by default, and `let` only when the value changes. Never `var`.
- Use `??` for a default when `0`, `false`, or `''` are valid values, and `?.` to read through something that can be missing.

### Functions

- A top-level function is a named `function` declaration. Callbacks are arrow functions.
- Use `async` and `await` instead of chains of `.then()`. Never leave a promise unhandled.
- A module exports what other files use and nothing else.

### Node scripts

- Open with a comment that says what the script does and how to run it, with its arguments.
- Import Node's built-in modules with the `node:` prefix: `import { readFileSync } from 'node:fs';`.
- Find files relative to the script with `import.meta.url`, not the folder it was run from.
- Run another program with `execFileSync` or `spawn` and its arguments as an array. Never build a shell command string from input.
- Exit with a non-zero code when the script fails, with a message that says what went wrong.

### Tests

- New logic gets a test in the project's test runner, such as Vitest or `node --test`.
- Run `npm test`, and `npm run check` where the project has one, before you finish.
