---
name: javascript-standards
description: Standards for ServiceNow JavaScript. Use when writing, reviewing, or fixing a Script Include, Business Rule, Client Script, UI Action, ACL, Scripted REST API, Scheduled Job, Fix Script, background script, widget client or server script, UI Script, or AngularJS provider.
---

# JavaScript Standards

Write ServiceNow JavaScript to these standards. When a rule here doesn't cover a case, follow the existing code in the project, and ask before guessing. A project's own written rules win over these.

## Formatting

- Single quotes. Two-space indent, even where ServiceNow's Format Code uses four.
- Braces on every block, even a one-line `if`, with the body on its own line. A blank line before `} else {`.
- Semicolons end every statement.
- Declare and assign on one line. Each object property on its own line.
- Every file ends with exactly one newline after its last line. A project's `.editorconfig` sets `insert_final_newline = true` so editors and formatters agree. Pasted into ServiceNow, it shows as one empty line, which does no harm.
- Match the JavaScript mode the script runs in. ES6 and later have `const`, `let`, arrow functions, and template literals, so use them there. ES5 mode has none of them, so join strings with `+`.

## Blank lines follow statement shape

Statements of the same shape sit together, and one blank line separates groups of different shapes. Plain assignments are one shape. Creating a GlideRecord is its own shape. A run of method calls on the same object is one shape. `return` and each `if`, `for`, `while`, or `try` block are their own shape.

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

## Names

- Names say what something is for. Never a bare `gr`, `rec`, or `tmp`, or an abbreviation a reader has to guess.
- Well-known abbreviations are fine. Write one as a word: capital first letter, the rest lowercase, even at two letters: `sysId`, `userId`, `getHtml`, `XmlParser`. At the start of a name it is all lowercase: `htmlContent`. ServiceNow's own names keep their spelling: `gs.getUserID()`, `sys_id`.
- Variables and functions are camelCase. A constant declared with `const` at the top of a script, in ES6 and later, is all caps with underscores: `MAX_RETRIES`. ES5 has no `const`, so a constant there is a camelCase `var`.
- A GlideRecord variable is `<table>Gr` (`incidentGr`), or `glideRecord` when the table isn't fixed. GlideAggregate follows suit: `<table>Ga`, or `glideAggregate`. Never a bare `gr`.
- A Script Include name is singular and says what it's about: the bare table noun (`User`) by default, since the scope already says whose it is. In the global scope on a client instance, start it with the client's agreed prefix (`AcmeUser`). Never `Utils`, `Helper`, or similar.
- Record functions are `get...Record`, `create...Record`, `update...Record`, and `delete...Record`. A list is `get...Records`, and a count is `get...RecordCount`.
- No script names a scope, such as `x_acme_app`, in property names, table names, or calls. Read the value from a system property instead. `global.` before a platform API, such as `global.GlideQuery`, is fine.
- Store a result you use more than once in a well-named variable instead of calling the function again.

## Statements

- Prefer `forEach`, `map`, and `filter` for arrays. When you touch a `for` loop that one of them can replace, convert it. Keep a `for` loop where the code must stop early. Iterate a GlideRecord with `while (incidentGr.next())`.
- A ternary is fine for a small expression that chooses a value. Prefer `if` and `else` for anything more, and never use a ternary for control flow.
- No terse tricks, such as `!!value`. Write the explicit check: `return !gs.nil(sysId);`.
- Use `===` and `!==`, never `==` or `!=`.
- An anonymous function is written `function (`, with a space.

## Structure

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

## Data

- Count with GlideAggregate, never `getRowCount()`.
- Use `setLimit(1)` when you only need to know whether a record exists.
- Build complex filters as an encoded query from a list filter, not a chain of `addQuery()` and `addOrCondition()`. Never put user input into an encoded query string. Pass input as a value with `addQuery()`.
- Read fields with `getValue()` or `getDisplayValue()`. Set them with `setValue()`, or `setDisplayValue()` when you have the display value. Never direct access such as `current.state = 3` or `current.caller_id.name`.
- Read a reference's sys_id with `getValue('caller_id')`, never by dot-walking to `.sys_id`.
- Use `getDisplayValue()` instead of naming a table's display field.
- Read a true/false field with `getDisplayValue()`, which returns `'true'` or `'false'`. `getValue()` returns `'1'` or `'0'`.
- Check the result of `insert()` and `update()`, and throw when it's empty.
- Avoid heavy queries on large tables. Precompute the answer when the same lookup runs often.

## On the client

- Use data already on the form first. Push what's known at load through `g_scratchpad` from a display Business Rule.
- Call the server with GlideAjax and the asynchronous `getXMLAnswer()`. Never client-side GlideRecord or `g_form.getReference()`.
- Pass the display value with a reference: `g_form.setValue('assigned_to', userSysId, userName)`.
- Guard `onChange` scripts early and cheapest first: `isLoading`, an empty `newValue`, no change, then values already on the form.
- Use a UI Policy instead of a Client Script to make a field mandatory, read-only, or visible.
- No DOM manipulation. Use `g_form`.

## Business Rules

- Give every Business Rule a condition in the Condition or Filter Conditions field, not in the script.
- Choose the timing for the job: display to pass data to the client, before to change the current record, after to update related records right away, and async for work that can wait.
- Never call `current.update()` in a Business Rule.
- Space the Order values 100, 200, 300. A rule that sets a value runs before a rule that reads it. Keep tightly coupled steps in one rule or one Script Include.
- Hand slow follow-on work to the event queue with `gs.eventQueue()` and a Script Action.

## Security

- Use `GlideRecordSecure`, or check `canRead()` and `canWrite()`, whenever a user's request drives the query: client-callable Script Includes, Scripted REST APIs, and widgets.
- Keep ACL scripts to in-memory checks, such as roles and values on the current record. No queries inside an ACL.
- Keep passwords, tokens, and keys in credential records.

## UI Actions

- Run validation on the client and record changes on the server.
- Always set a condition so the action shows only where it applies.
- After a server action, redirect with `action.setRedirectURL()` and confirm with `gs.addInfoMessage()`.
- Check first whether a UI Policy or Flow does the job with no script.

## Unattended scripts

- Scheduled Jobs process a capped batch per run, or only the records that still need work.
- Fix Scripts are safe to run twice, check state before they write, and log what they changed. Run them on sub-production first.
- Background scripts use `setLimit()` while you develop. Anything that must reach another instance goes in a Fix Script.

## Widgets

- Don't customize or clone an out-of-the-box widget to change how it behaves. A customized widget stops taking upgrades. Make the change in the theme's JS Includes instead.
- A widget's client script is `api.controller = function (...) { };`, and its server script is wrapped in `(function () { })();`.
- A scroll or animation loop never relies on `requestAnimationFrame` alone to finish. Race it against a `setTimeout`.

## Errors and logging

- Validate input at the start of every function, and check a value exists before you use it.
- Wrap only the call that can really fail, such as `JSON.parse` or an integration, in `try` and `catch`. Log it with context, then throw. Never leave a `catch` empty.
- Log and throw through a private `_throwError(functionName, message)` method that prefixes `<ScriptName>.<functionName>:`.
- Log with `gs.info`, `gs.warn`, and `gs.error` at the right level, with values you could debug from. Gate verbose logging behind a system property that's off by default. Don't ship `gs.log` or `gs.print`.
- Re-check critical input on the server. Client validation alone isn't enough.
- No `eval()`.
- No hard-coded sys_ids, names, or people. Look values up, or read them from a system property.
- Never build a query or a script from user input.

## Comments

- Few comments. Where a comment would say what a block does, extract a function whose name says it. Keep a comment only for a reason the name can't carry, in one plain line.
- No dates, names, ticket numbers, or change history in comments.

## Before you hand it over

- Every rule above holds.
- Write a little, test it, and continue. Test on a personal developer instance or sub-production, including no records, no access, and large volumes.
- Every API you don't use daily matches the ServiceNow API reference for the client's release.
