# GlideFast design standards

The GlideFast standards for how our own web apps look and behave: colors, type, spacing, controls, icons, and motion. They are for anyone who builds an app, with or without AI.

They do not cover Service Portal or Employee Center portals. A portal follows the client's theme and the [CSS standards](../css/README.md).

**Draft 0.1 · Written 2026-12-22, not yet reviewed.**

## Start here

This works with any stack. The tokens and components are plain CSS, with nothing to install.

1. Open the [component page](https://arbour13.github.io/standards/skills/design-standards/example.html) to see every control, icon, and color, in light and dark.
2. Copy [tokens.css](../skills/design-standards/tokens.css) and [components.css](../skills/design-standards/components.css) into your app, and load them in that order.
3. Run `node check-design.js <your app's folder>`, with [check-design.js](../skills/design-standards/check-design.js), to list what is still off the system. The check needs Node, but your app doesn't.

An AI tool can do all of this for an app you already have. Give it the [Design Standards skill](../skills/design-standards/SKILL.md) and ask it to restyle the app.

## Principles

- [Use a Token for Every Value](use-a-token-for-every-value.md)
- [Choose the Right Control](choose-the-right-control.md)
- [Show Every State and Change](show-every-state-and-change.md)
- [Use One Icon for Each Action](use-one-icon-for-each-action.md)

## Not covered yet

Data tables, side navigation, page layouts, and charts have no component yet. Build them from the tokens, and tell us what you needed.
