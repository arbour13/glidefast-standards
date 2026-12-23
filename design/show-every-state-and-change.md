# Show Every State and Change

A control should always show what it is, what it is doing, and whether it can be used. A change on the screen should show where things came from and where they went.

## Change Tone, Not Size

Under the pointer, a control takes a light gray tint, and a deeper one while it is pressed. It never lifts, grows, or gains a shadow. An action that deletes turns red only under the pointer or the focus.

## Keep the Focus Ring

Every control shows the same 2px ring when someone reaches it from the keyboard. Never remove it, and check that a scrolling or clipped area doesn't cut it off. A bar that stays at the top while the page scrolls must cover the page's full width, or the ring shows beside it.

## Put State in the Markup

Mark a chosen tab with `aria-selected`, a chosen button with `aria-pressed`, and a wrong field with `aria-invalid`. The styles read those, so what people see and what a screen reader says always agree.

```html
<!-- avoid -->
<button class="ds-tab active">Overview</button>

<!-- prefer -->
<button class="ds-tab" role="tab" aria-selected="true">Overview</button>
```

Use the real element first: a button, a checkbox, a radio button. The browser then handles the keyboard. If your app already builds a control from a `<div>`, give it a `role` and a `tabindex`, use `aria-checked` and `aria-disabled` for its state, and make Enter, Space, and the arrow keys work.

```html
<div class="ds-switch" role="switch" tabindex="0" aria-checked="true" aria-label="Send a daily summary"></div>
```

## Ease Both Ways

Anything that shows, hides, opens, or closes eases in and out. A small change, such as a hover, takes 120 to 160 milliseconds. A panel or a sliding mark takes 200 to 260. Read the durations from the tokens, which turn to 0 for anyone whose system asks for less motion.

A chevron points down while its section is closed. It turns counter-clockwise to open and clockwise to close.

## Start Sections Closed

A section that folds starts closed, and the person opens what they need. While it is closed, the keyboard can't reach what is inside it.
