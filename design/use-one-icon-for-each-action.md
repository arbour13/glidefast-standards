# Use One Icon for Each Action

An icon works only when people have learned it. If delete is a trash can on one screen and an X on the next, they have to stop and read. Every app uses the same set, and the same icon for the same action.

## Use Lucide

Every icon comes from [Lucide](https://lucide.dev/icons), a free set of line icons that works with any stack. Don't mix in another set, an emoji, or an icon an AI tool drew.

If Lucide has nothing that fits, use words. Draw one only when words won't do, on Lucide's 24px grid with a 2px line and round ends.

## Keep One Size, Line, and Color

An icon is 14px in a control, and 16px when it stands alone or sits beside a heading. The class `ds-icon` sets the size, the line, and the color, which is always the color of the words beside it.

```html
<!-- avoid -->
<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#054b80" stroke-width="1.5">...</svg>

<!-- prefer -->
<svg class="ds-icon" viewBox="0 0 24 24" aria-hidden="true">...</svg>
```

## Use Words Too

An icon beside words is hidden from screen readers with `aria-hidden="true"`, since the words already say it. A button with only an icon has an `aria-label`. Use one only for actions people know without words, such as close, search, and delete.

## The Icon for Each Action

The [component page](https://arbour13.github.io/standards/skills/design-standards/example.html) shows each one, ready to copy. For anything not listed, search Lucide, and then use that icon for it everywhere in the app.

| Action or thing | Lucide icon |
| --- | --- |
| Add | `plus` |
| Edit or rename | `pencil` |
| Delete | `trash-2` |
| Close or cancel | `x` |
| Save | `save` |
| Undo | `undo-2` |
| Redo | `redo-2` |
| Copy | `copy` |
| Duplicate | `copy-plus` |
| Download | `download` |
| Upload | `upload` |
| Refresh | `refresh-cw` |
| Attach | `paperclip` |
| Send | `send` |
| Run or play | `play` |
| Search | `search` |
| Filter | `list-filter` |
| Sort | `arrow-up-down` |
| More actions | `ellipsis` |
| Drag to move | `grip-vertical` |
| Settings | `settings` |
| Show | `eye` |
| Hide | `eye-off` |
| Favorite | `star` |
| Open a section or list | `chevron-down` |
| Previous | `chevron-left` |
| Next | `chevron-right` |
| Back | `arrow-left` |
| Forward | `arrow-right` |
| Open in a new tab | `external-link` |
| Link | `link` |
| Home | `house` |
| Main menu | `menu` |
| Sign out | `log-out` |
| Done or chosen | `check` |
| Success | `circle-check` |
| Information | `info` |
| Warning | `triangle-alert` |
| Error | `circle-alert` |
| Help | `circle-question-mark` |
| Person | `user` |
| People | `users` |
| Date | `calendar` |
| History | `history` |
| Document | `file-text` |
| Folder | `folder` |
| Email | `mail` |
| Locked | `lock` |
| Light | `sun` |
| Dark | `moon` |
| Match the computer | `monitor` |

## Keep the License

Lucide is free to use, in apps we sell too, as long as its license stays with the icons. Copy [icons-license.txt](../skills/design-standards/icons-license.txt) into the app when you copy icons. An app that installs a Lucide package already has it.
