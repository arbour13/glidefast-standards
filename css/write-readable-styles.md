# Write Readable Styles

Someone else will change this stylesheet later, often in a small editor on the instance with no tooling to help. Write it so a rule is easy to find and easy to read.

## Use rem with Care

rem is encouraged, and ServiceNow uses it widely. Don't convert rem to px on sight.

Take care where a length feeds a calculation. A Bootstrap function or variable that expects px can fail when it is given rem, so keep the units in a calculation the same.

## Write Box Shorthands with One, Two, or Four Values

A box shorthand such as `padding`, `margin`, `inset`, or `border-width` takes one, two, or four values, never three.

```scss
// avoid: the reader must work out that left copies right
margin: 0 0 24px;

// prefer
margin: 0 0 24px 0;
```

## Format Mixin Calls the Same Way Every Time

Every `@include` that passes parameters puts each parameter on its own line, even when there is only one. A call with no parameters stays on one line.

In a block, mixin calls come first, then the plain styles, with one empty line between the two.

```scss
.request-link {
  @include btn-link(
    $text-decoration: underline
  );
  @include truncate;

  color: $text-primary;
  font-weight: $font-weight-semibold;
}
```

## Share One Block Between States

States that take the same styles share one block, with each selector on its own line. Never write the same styles twice.

```scss
.request-link {
  &:hover,
  &:focus {
    color: $brand-primary;
  }
}
```

## Order Rules So They Can Be Found

How an include is ordered depends on what it styles.

- An include for one page or one widget follows the order of its markup, top to bottom. A reader looking at the page finds each rule in the same place in the file.
- An include with no single page behind it, such as a global include, lists element selectors first, then ids, then classes, each group in alphabetical order. A new rule goes where its selector sorts, not beside the rule being edited.

Alphabetical order is not cascade order. Where two rules style the same element, nest one in the other so their order can never change the result.

## Write a Shared Declaration Once

A declaration that two or more rules share for the same reason is written once, on their selectors together, ahead of the per-item rules. Each item's own rule then holds only what is its own.

```scss
.container-2,
.container-5 {
  background: $background-secondary;
}

.container-2 {
  padding: $spacing-lg 0;
}

.container-5 {
  padding: $spacing-xl 0;
}
```

## Comment Only What the Code Cannot Say

Most rules need no comment. Where one is needed, write one plain line that says what the rule does, or names the platform quirk it works around, why something is `!important`, or why a selector is written the way it is.

Never write dates, names, ticket numbers, or an account of what a rule replaced. Comments ship to the client's instance in the include's source, and the client reads them.

```scss
// the compiler drops min(), so the width is capped with max-width instead
.menu-panel {
  max-width: 100%;
  width: $menu-width;
}
```

## End the File with One Newline

A CSS or SCSS file, and the text of an include on the instance, ends with exactly one newline after its last line. Editors and formatters add it by default, and a repo's `.editorconfig` sets `insert_final_newline = true` so they agree.