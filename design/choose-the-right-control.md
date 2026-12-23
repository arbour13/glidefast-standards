# Choose the Right Control

People learn a control once and expect it to work the same way everywhere. Pick it by what the person is doing, not by what looks good in the space.

## Match the Control to the Choice

| The person is | Use |
| --- | --- |
| Turning one setting on or off | A switch |
| Picking any number from a list | Checkboxes |
| Picking one of two to six short words | A word switch |
| Picking one of a few that need explaining | Choice cards |
| Picking one of many | A select |
| Moving between views of the same thing | Tabs |
| Moving between a few pages that belong together | Page tabs |
| Going to another page | A link, or a card when it needs a line to explain it |
| Learning what an icon button does | A tooltip |
| Moving around the app, up to five pages | The menu in the header |
| Moving around the app, more pages than that | A side menu |
| Acting on one item | A menu |
| Answering a question before going on | A dialog |

## Give Each Page One Primary Button

The mint button is the one main action on a page or in a dialog. Every other button is outlined. In a toolbar, use ghost buttons, so the row stays quiet. When everything is filled, nothing stands out.

## Line Up What Shares a Row

Controls in one row have one height. A button and a field have the same height and corners, so they line up on their own.

## Make a Dense Tool Compact

An editor with a side panel full of settings needs smaller controls than a form does. Put `ds-compact` on the panel, and every control inside it is 32px tall instead of 40px. They grow on a touch screen, so they are still easy to press. Leave ordinary pages and forms at full size.

## Say What Happened

| To say | Use |
| --- | --- |
| Something just happened | A toast, with Undo when it can be undone |
| Where something stands now | A status |
| What is wrong with a field | An error under the field |

Say what went wrong and what to do next: "Enter an email address," not "Invalid input."
