# Write Readable Code

Others will work with your code in the future. Always make it easy to read and understand, and follow your organization's formatting standards. What is obvious today is rarely obvious six months from now.

## Comment Your Code

Write few comments. Where code needs explaining, move it into a function whose name says what it does. A well-named function explains itself and stays accurate when the code changes, while a comment drifts out of date and then misleads.

```js
// avoid: a comment explains what the next lines do
// stop this record from ever reminding again
recordGr.setValue('return_reminder', new GlideDateTime());
recordGr.update();

// prefer: the function name says it
stopReturnReminders(recordGr);
```

Where a comment is still needed, such as for a platform quirk or a reason the code cannot show, keep it to one plain line. Never restate what the code already says.

## Use White Space

Empty lines and spaces make code readable, and readable code is easier to fix. Blank lines group related statements so the logical structure is visible; spaces within a line make the individual tokens legible. Indent with two spaces, even where ServiceNow's **Format Code** button uses four.

Cramped code hides its own logic:

```js
function createRelationship(typeId,childGr,parentGr){
var relationshipGr=new GlideRecord('cmdb_rel_ci');
var relationshipTypeGr=new GlideRecord('cmdb_rel_type');
if(childGr==parentGr)
return;
if(relationshipTypeGr.get(typeId)){
relationshipGr.initialize();
relationshipGr.setValue('type',relationshipTypeGr.getUniqueValue());
relationshipGr.setValue('child',childGr.getValue('sys_id'));
relationshipGr.setValue('parent',parentGr.getValue('sys_id'));
relationshipGr.insert();
}
}
```

A few spaces, blank lines, and consistent braces make the same logic obvious - and always wrap an `if` body in curly braces, even a one-liner:

```js
function createRelationship(typeId, childGr, parentGr) {
  var relationshipGr = new GlideRecord('cmdb_rel_ci');
  var relationshipTypeGr = new GlideRecord('cmdb_rel_type');

  if (childGr.getUniqueValue() === parentGr.getUniqueValue()) {
    return;
  }

  if (relationshipTypeGr.get(typeId)) {
    relationshipGr.initialize();
    relationshipGr.setValue('type', relationshipTypeGr.getUniqueValue());
    relationshipGr.setValue('child', childGr.getUniqueValue());
    relationshipGr.setValue('parent', parentGr.getUniqueValue());

    var relationshipSysId = relationshipGr.insert();

    if (!relationshipSysId) {
      var message = 'createRelationship: could not create the relationship';

      gs.error(message);
      throw new Error(message);
    }

    return relationshipSysId;
  }
}
```

## Write Simple Statements

Less experienced developers may maintain your code later, so favor clarity over cleverness. It is the engine's job to make code fast, not yours.

A ternary is fine for a small expression that chooses a value:

```js
var label = isActive ? 'Active' : 'Inactive';
```

Prefer `if` and `else` for anything more, and never use a ternary for control flow:

```js
var result;

if (x === y) {
  result = a;

} else {
  result = b;
}
```

## Use Descriptive Names

Meaningful names tell the reader what the code is for. This is impossible to follow:

```js
function del(r, d, s) {
  var a = 0;

  if (s === 13) { // 13 = cancelled
    r.deleteRecord();

  } else {
    a = d;
  }

  return a;
}
```

Rename everything for intent and it reads itself:

```js
function deleteIfCanceled(glideRecord, state, defaultAnswer) {
  var canceledState = 13;
  var answer = 0;

  if (state === canceledState) {
    glideRecord.deleteRecord();

  } else {
    answer = defaultAnswer;
  }

  return answer;
}
```

Well-known abbreviations are fine. Write one as a word, with a capital first letter and the rest lowercase, even at two letters: `sysId`, `userId`, `getHtml`, `XmlParser`. At the start of a name it is all lowercase: `htmlContent`. ServiceNow's own names keep their spelling, such as `gs.getUserID()` and `sys_id`.

Variables and functions are camelCase. A constant declared with `const`, in ES6 and later, is all caps with underscores: `MAX_RETRIES`. ES5 has no `const`, so a constant there is a camelCase `var`.

Prefer `forEach`, `map`, and `filter` for arrays, which name each item and need no counter. When you touch a `for` loop that one of them can replace, convert it. A `for` loop stays where the code must stop early, and there `i` is a clear name for the counter:

```js
list.forEach(function (item) {
  processItem(item);
});
```

## Match the JavaScript Mode

Write for the JavaScript mode the script runs in. ES6 and later have `const`, `let`, arrow functions, and template literals, so use them there. ES5 mode has none of them, so join strings with `+`:

```js
// ES5
var message = 'Incident ' + number + ' was assigned to ' + assignee;
```

```js
// ES6 and later
const message = `Incident ${number} was assigned to ${assignee}`;
```

## End Every File with One Newline

Every script file ends with exactly one newline after its last line. Editors and formatters add it by default, and a repo's `.editorconfig` sets `insert_final_newline = true` so they agree. A script pasted into ServiceNow shows it as one empty line at the end, which does no harm.

## Store Repeated Results in a Variable

Avoid calling the same function repeatedly to get the same answer - it hurts both readability and, depending on the call, performance. Name the value once and reuse it:

```js
if (gs.getUserID() === current.getValue('assigned_to') ||
  gs.getUserID() === current.getValue('u_coordinator') ||
  gs.getUserID() === current.getValue('caller_id')) {
    // do some processing here
}
```

reads far better as:

```js
var currentUser = gs.getUserID();
var isOwner = currentUser === current.getValue('assigned_to');
var isCoordinator = currentUser === current.getValue('u_coordinator');
var isCaller = currentUser === current.getValue('caller_id');

if (isOwner || isCoordinator || isCaller) {
  // do some processing here
}
```