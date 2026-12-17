---
name: css-standards
description: Standards for ServiceNow portal styling in CSS and SCSS. Use when writing or reviewing widget CSS, theme CSS Includes, theme variables, or any Service Portal or Employee Center styling.
---

# CSS Standards

Write portal styling to these standards. Before naming anything on a client's portal, look at one of the client's existing widgets and match its conventions, such as how it names classes. When a rule here doesn't cover a case, follow the existing code in the project, and ask before guessing.

## Formatting

- Two-space indent. Single quotes in strings.

## Where styling goes

- Don't customize or clone out-of-the-box widgets to change how they look or behave. A customized widget stops taking upgrades. Make the change in the theme's CSS Includes or JS Includes instead.
- CSS lives only in CSS includes. Never use a page's Page Specific CSS field. For one page, use an include and a class set on the container to scope it.
- A custom widget's own CSS stays in the widget and must work on any portal. It reads only names every ServiceNow portal defines, such as `$text-primary` and `$brand-primary`, and uses `$sp-space--*` for spacing, with `!default` fallbacks: `$sp-space--lg: 16px !default;`.
- Theme-specific styling goes in the theme's includes, never in the widget record.

## Units and shorthands

- rem is encouraged, and ServiceNow uses it widely. Take care where a length feeds a calculation, such as a Bootstrap function or variable that expects px. Mixing rem into a px calculation can fail.
- Box shorthands take 1, 2, or 4 values, never 3: `0 0 24px 0`, not `0 0 24px`.

## Mixins and rule order

- Every `@include` that passes parameters puts each parameter on its own line, even a single one. A call with no parameters stays on one line: `@include btn;`.
- In a block, mixin calls come first, then the plain styles, with a blank line between.
- States with the same styles share one block: `&:hover,` then `&:focus` on the next line.
- An include for one page or widget follows the order of its markup, top to bottom.
- An include with no single page behind it lists element selectors, then ids, then classes, each group alphabetical. Where two rules style the same element, nest one in the other.
- A declaration several rules share for the same reason is written once, on their selectors together, ahead of the per-item rules.

## Variables

- Our own variables are named `$<category>-<variant>`: `$font-size-lg`, `$font-weight-semibold`, `$text-secondary`, `$background-hover`, `$border-card`, `$box-shadow-md`.
- Create a variable only when a value is reused. Don't pre-seed a list.
- Name a theme's variables clearly, then give ServiceNow the names it reads as aliases: `$brand-primary: $navy-500;`.

## Class names

- Follow the project's own class naming. On a client's portal, use BEM only where the client's widgets do, and then write each class in full.

## ServiceNow's Sass compiler

ServiceNow doesn't compile Sass the way standard tools do. These break on the instance, often with no error:

- `&__title` writes no rules. `&:hover` and `&.active` work.
- `:has()` works with a plain element inside (`.card:has(button:hover)`). It is dropped with a class inside, when it starts with a combinator (`:has(> textarea)`), and sometimes with a pseudo-class such as `:checked`. Add a state class in the template instead.
- A color function inside `#{}`, such as `#{rgba($brand, 0.12)}`, empties the whole include. Use `color-mix(in srgb, var(--brand, #{$brand}) 12%, transparent)` instead.
- `min()`, `max()`, and `clamp()` can drop the block they're in. Don't use them in theme or include CSS.
- A Sass map (`@each $a, $b in (...)`, `map-get`) empties the whole include. An `@each` over a plain list works.
- Brackets inside `calc()` are dropped. Write the sum flat: `calc(-#{$a} - #{$b})`.
- A sum in a media query is left unworked. Put the sum in a variable and use that.
- An `@media` nested inside a mixin stays nested and matches nothing. Wrap the `@include` in the `@media` instead.
- A mixin parameter's default is read from the global scope, so don't default a parameter to another parameter that shares a theme variable's name, such as `$border`.
- Compiled theme CSS can lag after the theme's variables change. Refresh after a pause before deciding something failed.

## Accessibility

- Every focusable element shows a full focus ring. Check that no ancestor with `overflow: hidden` clips it.
- A hidden element gives its space back.

## Comments and file endings

- Most rules need no comment. Where one is needed, one plain line naming what the rule does or the platform quirk it works around. No dates, names, or change history, since comments ship to the client's instance.
- Every file ends with exactly one newline after its last line.
