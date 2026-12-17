---
name: html-standards
description: Standards for ServiceNow widget templates and portal HTML. Use when writing or reviewing a Service Portal or Employee Center widget's HTML template, or other portal markup.
---

# HTML Standards

Write widget templates and portal HTML to these standards. When a rule here doesn't cover a case, follow the existing code in the project, and ask before guessing.

## Layout

- Two-space indent.
- An element with short content, such as each `<a>` and `<li>`, is on one line with its content inline.
- A container opens and closes on its own lines.
- No blank lines in a template.
- Space between an icon and its text comes from CSS, not line breaks.
- Double quotes around attribute values.
- Every file ends with exactly one newline after its last line.

## Elements

- Use the element made for the job: `<button>` for an action, `<a>` for a link, and headings in order.
- A `<button>` that doesn't submit a form has `type="button"`.
- Every form field has a label, and every image that carries meaning has `alt` text.
- No inline `style` attributes. Styling goes in CSS.

## Accessibility

- A closed panel, drawer, or menu is `inert`, so keyboard focus and screen readers can't reach what the user can't see.
- Collapsible sections start closed.

## In AngularJS templates

- A template expression never calls a function that returns a new array or object (`ng-repeat="item in c.getItems()"`). It never settles and throws `infdig`. Compute the list into a property and update it when the data changes.
- Use `ng-if` to leave out what doesn't apply, and `ng-show` only for something that toggles often.
- Give `ng-repeat` a `track by` when its items have an id: `ng-repeat="item in c.items track by item.sysId"`.
- Text from the server goes through `{{ }}` binding, never `ng-bind-html` unless the server has cleaned it.
