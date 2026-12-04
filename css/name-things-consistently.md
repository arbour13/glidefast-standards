# Name Things Consistently

A name is how the next developer finds a rule or a value. Names that follow one pattern can be guessed, and names that follow the client's own pattern look like they belong.

## Follow the Client's Class Names

Before naming anything, open one of the client's existing widgets and match how it names classes. A new widget should read as if the same team wrote it.

Don't use BEM by default. Use it only where the client's widgets do. Other clients use one root class for the widget with plain class names nested under it:

```scss
.acme-banner-widget {
  .banner-content {
    padding: $sp-space--lg;
  }

  .search-container {
    margin: $sp-space--lg 0 0 0;
  }
}
```

Where the client does use BEM, write each class in full. ServiceNow's compiler writes no rules for a suffix on the parent selector such as `&__title`. See [A BEM Suffix on the Parent Selector Writes Nothing](work-with-servicenows-sass-compiler.md#a-bem-suffix-on-the-parent-selector-writes-nothing).

## Name Variables by Category and Variant

Our own variables are named `$<category>-<variant>`, with a single dash and a plain variant name.

| Category | Examples |
| --- | --- |
| Font size | `$font-size-base`, `$font-size-lg`, `$font-size-xs`, and `$font-size-h1` to `$font-size-h6` |
| Font weight | `$font-weight-light`, `$font-weight-normal`, `$font-weight-semibold`, `$font-weight-bold` |
| Text color | `$text-primary`, `$text-secondary`, `$text-tertiary`, `$text-white` |
| Background | `$background-primary`, `$background-secondary`, `$background-hover`, `$background-active`, `$background-selected` |
| Border color | `$border-primary`, `$border-secondary`, `$border-card` |
| Box shadow | `$box-shadow-sm`, `$box-shadow-md`, `$box-shadow-lg`, with `-inset` variants such as `$box-shadow-lg-inset` |

The category comes from the CSS property the value is used for. A saved background color is `$background-*`, a border color is `$border-*`, and a shadow is `$box-shadow-*`.

These names line up with a portal theme's own values. A widget that declares one as `$text-secondary: #5c6470 !default;` takes the theme's value wherever the theme defines it.

Spacing in a widget's own CSS is the exception. It uses ServiceNow's `$sp-space--*` names, as [Keep a Custom Widget Portable](put-styling-in-the-right-place.md#keep-a-custom-widget-portable) explains.

## Create a Variable Only When a Value Is Reused

Don't start a stylesheet with a list of variables in case they are needed. Create a variable when a value is used a second time, and name it then. A variable used once only makes the reader look in two places.

## Map Your Names to ServiceNow's Names

An out-of-the-box stylesheet that reads `$brand-primary` does not force a theme to keep its own color under that name. Name the theme's variables clearly, then give ServiceNow the names it reads as aliases:

```scss
$navy-500: #1f3a5f;

$brand-primary: $navy-500;
```

The names ServiceNow requires are names to provide, not names to build the theme around.