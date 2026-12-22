# Use a Token for Every Value

A token is a named value, such as `--ui-text` or `--sp-md`. When every app reads the same tokens, they look alike, dark mode works, and a change in one place reaches every screen.

## Read a Role, Not a Color

Colors have two layers. Base colors, such as `--gray-40`, are the paint. Roles, such as `--ui-text-soft`, say what the paint is for, and each has a value in light and in dark. A stylesheet reads only roles.

```css
/* avoid */
.note {
  color: #57606a;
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
| `--ui-accent`, `--ui-on-accent` | What can be pressed or is chosen, and the words on it |
| `--ui-hover`, `--ui-press` | Any control under the pointer, and while it is pressed |
| `--ui-success`, `--ui-warning`, `--ui-destroy` | How something went, or an action that deletes |

## Keep to the Scales

Space, type, corners, and motion each have a short list of steps. If a design seems to need a value between two steps, use the nearest one. A 1px or 2px line is a measurement, not a step, and can be typed.

| Scale | Steps |
| --- | --- |
| Space | 2, 4, 8, 12, 16, 24, 32 |
| Type | 11 for hints, 12 for controls, 13 for labels, 14 for reading, 15 for headings, 22 for a page's title |
| Corners | 10 for fields and menus, 14 for panels and dialogs, a pill for buttons |
| Control height | 22, 26, 28, 30, 40 |

On a touch screen, the control heights and field text grow on their own.
