# Work with ServiceNow's Sass Compiler

ServiceNow does not compile portal SCSS the way standard tools such as dart-sass do. A stylesheet that compiles cleanly on your computer can lose rules on the instance, usually with no error. Only the CSS the instance serves shows what really compiled.

## Check What the Instance Served

After adding or pasting an include, check that its rules reached the page. When an include seems to have no effect, look at the compiled CSS the instance serves before changing the styles. A missing block usually means one of the cases below, and the rules around it often compile normally.

Compiled theme CSS can also lag after the theme's variables change. An include that calls a newly added mixin can render as if the mixin did not exist, then work a little later. Refresh after a pause before deciding something failed.

## A BEM Suffix on the Parent Selector Writes Nothing

`&__title` saves without an error and writes no rules. `&:hover` and `&.active` work. Write each BEM class in full:

```scss
// avoid: compiles to nothing
.card {
  &__title {
    font-weight: $font-weight-semibold;
  }
}

// prefer
.card__title {
  font-weight: $font-weight-semibold;
}
```

## Use :has() Only with a Plain Element Inside

`:has()` compiles with an element selector inside it, such as `.card:has(button:hover)`. It is dropped in these cases:

- With a class inside: `.card:has(.btn:hover)`.
- Starting with a combinator: `.flex-item:has(> textarea)`.
- Sometimes with a pseudo-class on the element: `label:has(input:checked)` and `&:has(a:focus-visible)` have both been dropped.

Where `:has()` is not safe, have the template add a state class and style that, or draw the effect on the child itself, such as a focus ring on a link's covering `::after`.

## Don't Put a Color Function Inside Interpolation

A Sass color function inside `#{}`, such as `--tint: #{rgba($brand-primary, 0.12)};`, makes the instance compile the whole include to nothing. `#{$variable}` alone works.

For a see-through brand color in a custom property, use `color-mix`:

```scss
--tint: color-mix(in srgb, var(--brand-primary, #{$brand-primary}) 12%, transparent);
```

## Don't Use min(), max(), or clamp()

A `min()`, `max()`, or `clamp()` in a value can drop the whole block it stands in. Don't use them in theme or include CSS.

## Don't Use Sass Maps

A Sass map, such as `@each $role, $color in ('accent': $x)` or `map-get`, empties the whole include. An `@each` over a plain list works. Where a map would be used, write each rule out.

## Write calc() Sums Flat

Brackets inside `calc()` are dropped, which changes the result. `calc(-1 * (#{$a} + #{$b}))` compiles to `calc(-1 * 24px + 2.1rem)`. Write the sum flat:

```scss
margin-left: calc(-#{$a} - #{$b});
```

## Work Out a Media Query Sum in a Variable

A sum written in a media query is left unworked, and the browser ignores the query. A sum in a variable is worked out, so put it there:

```scss
// avoid: compiles to (min-width: 768px + 1px)
@media (min-width: $screen-sm-min + 1px) { }

// prefer
$wide: $screen-sm-min + 1px;

@media (min-width: $wide) { }
```

## Keep @media Out of Mixins

An `@media` under a nested selector inside a mixin stays nested inside its parent rule in the compiled CSS, so its rules match nothing. Put the media rules in a mixin of their own, and wrap that mixin's `@include` in the `@media` where it is used.

## Don't Default a Mixin Parameter to Another Parameter

A mixin parameter's default is read from the global scope. With `$hover-border: $border` in a signature, ServiceNow reads the theme's global `$border` when one exists, where standard Sass reads the earlier parameter. Never default a parameter to another parameter whose name is also a theme variable. Use `null`, or a named theme variable.

## Theme Variables Can Be Used Before They Are Defined

In a theme's CSS variables field, `$a: $b;` written above `$b: value;` compiles on the instance, and `$a` takes the later value. Out-of-the-box themes do this. Standard Sass stops with an "Undefined variable" error, so a stylesheet that must also compile outside the instance defines each name above its first use.