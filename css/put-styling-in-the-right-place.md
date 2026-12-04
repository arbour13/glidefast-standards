# Put Styling in the Right Place

Where a rule lives decides whether it survives an upgrade, whether the next developer can find it, and whether a widget can move to another instance. Decide where a rule belongs before writing it.

## Leave Out-of-the-Box Widgets Alone

Don't customize or clone an out-of-the-box widget to change how it looks or behaves. A customized widget stops taking platform upgrades, and a clone never gets them at all. Each one becomes something the client must maintain forever.

Make the change from the theme instead:

- A change in how the widget looks goes in one of the theme's CSS Includes.
- A change in how it behaves goes in one of the theme's JS Includes. Watch the widget, then adjust its markup or set a class or attribute that CSS can read.

When a widget shows the wrong message or is missing a state, the fix is still a theme include, not a widget edit.

## Keep CSS in CSS Includes

On a portal, CSS lives only in CSS Includes (`sp_css`). Never use a page's Page Specific CSS field, and never put styles anywhere else a developer would not think to look.

For styling that applies to one page, write a CSS Include and scope it with a class set on the page's container record:

```scss
.container-knowledge-home {
  .panel {
    border: 0;
  }
}
```

A developer looking for a rule then has one kind of record to search.

## Keep a Custom Widget Portable

A custom widget's own CSS stays in the widget record, and it must work on any portal, including one on another instance with a different theme.

- Read only the names every ServiceNow portal defines, such as `$text-primary` and `$brand-primary`.
- Use ServiceNow's `$sp-space--*` names for every gap, margin, and padding.
- Declare a `!default` fallback for each name the widget reads, so the widget compiles on a theme that doesn't define it. The portal theme's value wins wherever the theme has one.
- Open a widget CSS field that declares fallbacks with one comment line that says so and names no portal.

```scss
// fallbacks so this widget compiles on any theme; the portal theme's values win
$sp-space--sm: 8px !default;
$sp-space--lg: 16px !default;
$sp-space--xl: 24px !default;

.request-card {
  padding: $sp-space--lg;
}
```

Never read a variable that only one theme defines. The widget would compile on that portal and break on every other.

## Keep Theme Styling in the Theme

Styling that belongs to one theme goes in that theme's includes, never in a widget record. Theme includes may read the theme's own variable names. A widget may not.

When a widget needs to look different on one portal, write that difference in the portal's theme and leave the widget's own CSS as it is.