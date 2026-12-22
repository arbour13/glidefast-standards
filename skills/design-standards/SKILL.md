---
name: design-standards
description: Makes a web app look like one of ours, with shared design tokens, component styles, and a check for anything off the system. Use when building a new app's interface, restyling or rebranding an app someone made with AI, adding a screen or control to an app that already uses these tokens, or checking an app's look. Not for Service Portal or Employee Center pages, which follow the portal's own theme.
---

# Design Standards

Give an app our look by changing its styling, never what it does. Five files beside this one do most of the work:

- `tokens.css`: every color, size, space, corner, shadow, and duration, in light and dark.
- `components.css`: buttons, fields, switches, tabs, panels, menus, dialogs, and more, drawn from the tokens. Each class starts with `ds-`.
- `example.html`: every component with its markup, in both modes, and the icon for each common action. Open it to see the look, and copy markup from it.
- `icons-license.txt`: the license for the icons. Copy it into any app that takes icons from `example.html`.
- `check-design.js`: lists every value an app still types itself. Run it with `node check-design.js <app folder>`.

## Rules that always hold

- **Change the look, not the app.** Keep every feature, word, link, field, and event. If a style change needs a behavior change, ask first. A bug that was there before you started goes in your report, not in the change.
- **Read a token, never type a value.** A stylesheet reads a role (`--ui-*`), never a base color (`--gray-*`, `--blue-*`).
- **Use the component before writing a rule.** Write a new rule only for something `components.css` does not have, from tokens alone.
- **Don't change `tokens.css` or `components.css`.** They are copies. If the app needs something they lack, put it in the app's own stylesheet and tell the person.
- **Keep the app's own logo and name.** This gives an app a look, not a brand.
- **Leave colors that carry meaning.** A chart's series, a code editor's syntax colors, and a color the person picks stay. Put `design-ok:` and the reason in a comment on that line.

## Restyle an app

1. **See it first.** Run the app and open every screen, in light and dark if it has both. Take a picture of each. Note every way it is styled: stylesheets, a theme file, utility classes, a component library, or styles written in the code.
2. **Count what is off.** Run `check-design.js` on it and keep the total, so you can show the change.
3. **Work on a branch or a copy**, so the person can compare and go back.
4. **Add the files.** Copy `tokens.css` and `components.css` into the app and load them in that order, after any reset or library styles and before the app's own. Put `class="ds-page"` on the body. If the app already uses one of our variable names, such as `--sp-xl`, for a value of its own, remove its version so ours is the one that counts.
5. **Point the app's values at the tokens.** Most apps name their colors, sizes, and corners in one place: a stylesheet, a theme file, or a library's settings. Change each to read a role, by what it is used for and not by how close its color is. The table below pairs them. This one step changes most of the app. Where a theme only takes plain values, copy the value from `tokens.css` for each mode, with the role's name in a `design-ok:` comment.
6. **Remove the app's second set of dark colors.** The roles have a value in each mode. Set `data-theme="dark"` on `<html>` where the app switches modes now, and add no switch the app didn't have. A part with a mode of its own, such as a code pane, takes its own `data-theme`.
7. **Swap the controls,** one kind at a time through the whole app: buttons, fields, selects, switches, tabs, cards, menus, dialogs, then messages. Use the class from `components.css`, and delete the old rule once nothing uses it. Look for markup in scripts and data files as well as in the page. Where markup is generated and you can't give it a class, style the class it has from the same tokens. Where a control comes from a library, restyle it from the tokens to match `example.html`.
8. **Swap the icons** for Lucide's, as Icons below says. The same action gets the same icon on every screen.
9. **Fix the layout's values.** Every padding, margin, and gap takes the nearest step of the space scale. Check inline `style` attributes too, and remove any rule that puts a transition on everything.
10. **Run the check again,** and fix or excuse every line it lists.
11. **Look at every screen again** against the first pictures and `example.html`, as the last section says.

### Which role to use

Every stack has its own names for these. Match on the use, since the same word can mean different things: in some libraries `accent` is the hover gray, not the brand color.

| What the app uses it for | Role |
| --- | --- |
| Page background | `--ui-bg` |
| Card, panel, dialog, or menu background | `--ui-surface` |
| Group or quiet fill inside a panel | `--ui-raised` |
| Hover | `--ui-hover` |
| Text, quieter text, faintest text | `--ui-text`, `--ui-text-soft`, `--ui-text-faint` |
| Line between things, field outline | `--ui-border`, `--ui-border-strong` |
| Links, icons, and marks in the brand color | `--ui-accent` |
| Brand fill, and the text on it | `--ui-accent`, `--ui-on-accent` |
| Danger, success, warning | `--ui-destroy`, `--ui-success`, `--ui-warning` |
| Corners | `--ui-radius` |
| Type | `--ui-font`, `--ui-font-mono`, and the `--fs-*` sizes |

## Any stack

The tokens and components are plain CSS, so they work with any framework, or none, wherever the page is HTML.

- **Follow the app's own way of working.** Put the files where its stylesheets go and load them the way it loads the others. Add no package, build step, or framework.
- **The markup in `example.html` is plain HTML.** Write it in the app's own template or component language, and keep the classes, attributes, and order. Its scripts only show how a control behaves. Use the app's own way of handling events.
- **When the app has shared components,** change those once, not each place that uses them.
- **Parts sealed off from the page's styles,** such as a web component's shadow root, read the tokens but not the classes. Load `components.css` inside them too.
- **An app that doesn't draw with HTML,** such as a native mobile app, can't load these files. Put the values from `tokens.css` in its own theme, and match `example.html` by eye.
- **The check needs Node to run, but the app doesn't.** Without Node, search the app's files for typed colors, sizes, and durations instead. The check can't read every way of writing a style, so look at the screens as well.

## Build a new screen

Start from `example.html`. Put the page on `ds-page`, group things in `ds-panel`, and use the components as they are. Then run the check.

## The look

- **Calm and flat.** Grays do most of the work, and the accent marks what can be pressed, what is chosen, and where the focus is. A control changes tone when it is used. It never lifts, grows, or gains a shadow.
- **One primary button** on a page or in a dialog. Every other button is outlined, and a quiet one in a toolbar is a ghost.
- **Buttons are pills, fields have 10px corners, and panels and dialogs have 14px.** A button beside a field takes the field's height and corners. An icon button is round.
- **Panels float on the gray page**, 8px or more apart. Inside a panel, group rows in a well, not in another panel.
- **Shadows are only for what floats:** a panel, a menu, a dialog, a toast.
- **Sentence case** for buttons, labels, and headings. No labels in all capitals.
- **Type is small and even.** 12px for controls, 13px for a field's name, 15px for a panel's heading, 22px for a page's title. Words people read at length are 14px (`ds-prose`). Nothing people read is under 11px.
- **No gradients, glows, blurs, or emoji as icons.**

## Icons

- **Every icon is from Lucide** (https://lucide.dev). Don't mix in another set.
- **Never draw an icon's paths from memory.** Copy them from `example.html`, from a Lucide package the app already has, or from Lucide's site. If you can't get the real one, use words and tell the person.
- **Use the icon `example.html` names for an action.** `data-icon` holds its Lucide name. For an action not there, pick one from Lucide and use it for that action everywhere.
- **Put `ds-icon` on the `<svg>`,** with `viewBox="0 0 24 24"`. It sets the size, the line, and the color. It is 14px in a control, and 16px (`ds-icon--lg`) when it stands alone or sits beside a heading.
- **An icon beside words has `aria-hidden="true"`.** A button with only an icon also has an `aria-label`.
- **Replace every icon, not only the exact matches.** Take the closest one Lucide has by meaning, then by shape, and show the person each pair that isn't exact. If nothing is close, keep the old one and list it.
- **Leave the app's logo, other companies' logos, and drawings that aren't icons.**

## Which control

- One setting, on or off: a switch. Any number from a list: checkboxes.
- One of two to six short words: a word switch. One of a few that need explaining: choice cards. One of many: a select.
- Views of the same thing: tabs. Going to another page is a link.
- Actions on one item: a menu. A few words from the person, or a decision: a dialog.
- Something happened: a toast. Where something stands: a status.

## Motion and access

- Everything that shows, hides, opens, or closes eases both ways, on the `--dur-*` and `--ease*` steps. Those steps are 0 for anyone who asks for less motion.
- A chevron points down while closed. It turns counter-clockwise to open, `rotate(-180deg)`, and clockwise to close.
- Every control shows the focus ring from the keyboard. Never remove it, and check that nothing clips it.
- State is in the markup: `aria-selected`, `aria-pressed`, `aria-invalid`, `checked`, `disabled`. The styles read it from there.
- An icon button has an `aria-label`, and a field has a `<label>`.
- A closed panel or menu can't be reached by the keyboard.

## Before you finish

- The check passes, or each line left has a reason.
- You opened every screen in light and dark, at desktop and mobile widths. Nothing overlaps, is cut off, or scrolls sideways.
- You hovered, pressed, and tabbed to each kind of control, and opened every menu and dialog.
- The app still works: its own tests pass, and you used its main features.
- Tell the person what changed, the count before and after, what you left alone and why, and anything our components don't have yet.
