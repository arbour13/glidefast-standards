# Use a Token for Every Value

A token is a named value, such as `--ui-text` or `--sp-md`. When every app reads the same tokens, they look alike, dark mode works, and a change in one place reaches every screen.

## Read a Role, Not a Color

Colors have two layers. Base colors, such as `--slate-38`, are the paint. Roles, such as `--ui-text-soft`, say what the paint is for, and each has a value in light and in dark. A stylesheet reads only roles.

```css
/* avoid */
.note {
  color: #4a5b6e;
}

/* prefer */
.note {
  color: var(--ui-text-soft);
}
```

Choose a role by its job. If two roles have the same color today, use the one that describes your element, because they may differ tomorrow or in dark mode.

## Know the Main Roles

| Role | Use it for |
| --- | --- |
| `--ui-bg` | The page |
| `--ui-surface` | A panel, a menu, a dialog |
| `--ui-raised` | A well, a track, a disabled field |
| `--ui-text`, `--ui-text-soft`, `--ui-text-faint` | Main words, second lines, hints |
| `--ui-border`, `--ui-etch-line` | A clear edge, a soft line between rows |
| `--ui-primary`, `--ui-on-primary` | The one primary button, and the words on it |
| `--ui-accent`, `--ui-on-accent` | Links and what is chosen, and the words on it |
| `--ui-hover`, `--ui-press` | Any control under the pointer, and while it is pressed |
| `--ui-category`, `--ui-category-soft` | A second kind of thing, such as another record type. It says which kind, not how it went |
| `--ui-code-*` | Keywords, names, strings, numbers, and comments in code |
| `--ui-success`, `--ui-warning`, `--ui-destroy` | How something went, or an action that deletes |

If your app has its own name for a role, such as `--panel: var(--ui-surface)`, declare it on `:root, [data-theme]`. On `:root` alone, a dark part of a light page would keep the light color.

## Keep to the Scales

Space, type, corners, and motion each have a short list of steps. If a design seems to need a value between two steps, use the nearest one. A 1px or 2px line is a measurement, not a step, and can be typed. So is a large distance that places something, such as 160px above an empty page's message. Shrinking it to the nearest step moves the message, so keep it and say why in a comment.

| Scale | Steps |
| --- | --- |
| Space | 2, 4, 8, 12, 16, 24, 32 |
| Type | 12 for hints, 13 for labels, 14 for controls, 15 for reading, 16 for headings, 26 for a page's title |
| Corners | 5 for buttons, fields, and menus, 8 for panels and dialogs, a pill for a switch |
| Control height | 26, 32, 34, 40, 48 |

On a touch screen, the control heights and field text grow on their own.
