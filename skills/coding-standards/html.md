# HTML

These rules add to the core rules in [SKILL.md](SKILL.md) for HTML: ServiceNow widget templates, and markup in other projects, such as a Svelte component's.

## Layout

- An element with short content, such as each `<a>` and `<li>`, is on one line with its content inline.
- A container opens and closes on its own lines.
- No blank lines in a template.
- Space between an icon and its text comes from CSS, not line breaks.
- Double quotes around attribute values.

## Elements

- Use the element made for the job: `<button>` for an action, `<a>` for a link, and headings in order.
- A `<button>` that doesn't submit a form has `type="button"`.
- Every form field has a label, and every image that carries meaning has `alt` text.
- No inline `style` attributes. Styling goes in CSS.

## Accessibility

- A closed panel, drawer, or menu is `inert`, so keyboard focus and screen readers can't reach what the user can't see.
- Collapsible sections start closed.
