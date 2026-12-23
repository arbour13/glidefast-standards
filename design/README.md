# GlideFast internal app design

How GlideFast's internal web apps look and behave: the brand, colors, type, spacing, controls, icons, and motion. It is for anyone who builds an app for use inside the company, with or without AI.

It does not cover:

- Client work, which follows the client's brand.
- Service Portal and Employee Center portals, which follow the portal's theme and the [CSS standards](../css/README.md).
- A product that will be sold, which needs a look of its own.

**Draft 0.2 · Written 2026-12-23, not yet reviewed.**

## Start here

This works with any stack. The tokens and components are plain CSS, with nothing to install.

1. Open the [component page](https://glidefastconsulting.github.io/glidefast-standards/skills/design-standards/example.html) to see the header, every control, icon, and color, in light and dark.
2. Copy [tokens.css](../skills/design-standards/tokens.css), [components.css](../skills/design-standards/components.css), and [logo-white.png](../skills/design-standards/logo-white.png) into your app. Load the styles in that order.
3. Copy the header from the component page to the top of every page, and put your app's name in it.
4. Run `node check-design.js <your app's folder>`, with [check-design.js](../skills/design-standards/check-design.js), to list what is still off the system. The check needs Node, but your app doesn't.

An AI tool can do all of this for an app you already have. Give it the [Design Standards skill](../skills/design-standards/SKILL.md) and ask it to restyle the app.

## Principles

- [Show the Brand](show-the-brand.md)
- [Use a Token for Every Value](use-a-token-for-every-value.md)
- [Choose the Right Control](choose-the-right-control.md)
- [Show Every State and Change](show-every-state-and-change.md)
- [Use One Icon for Each Action](use-one-icon-for-each-action.md)

## Not covered yet

Data tables, side navigation, page layouts, and charts have no component yet. Build them from the tokens, and tell us what you needed.
