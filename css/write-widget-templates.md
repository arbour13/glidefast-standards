# Write Widget Templates

A widget's HTML template and its scripts are read in the same small editors as its CSS. Keep them compact and predictable.

## Keep Links and List Items on One Line

In a widget's HTML template, each `<a>` and each `<li>` sits on one line with its contents inline: icons, text, and nested spans and links. Containers such as `div`, `ul`, and `section` open and close on their own lines. A template has no blank lines, so sibling elements follow each other directly.

```html
<ul class="quick-links">
  <li ng-repeat="link in c.links"><a ng-href="{{link.url}}"><i class="fa {{link.icon}}"></i><span>{{link.label}}</span></a></li>
</ul>
```

## Space Icons with CSS

The space between an icon and its text comes from CSS, such as a `gap` on the link, never from a line break or a space in the template. Whitespace in markup changes with formatting. A gap does not.

```scss
.quick-links a {
  align-items: center;
  display: inline-flex;
  gap: $sp-space--sm;
}
```

## Write Widget Scripts in Their Fixed Forms

- A client script is `api.controller = function (<injections>) {` ... `};`, never a bare function.
- A server script is wrapped in a function that runs at once: `(function () {` ... `})();`. Never leave statements at the top level.
- A script with no code inside its wrapper keeps one empty line between the braces.

```javascript
api.controller = function ($scope) {
  var c = this;
};
```

## Use the Right Element

Use the element made for the job: `<button>` for an action, `<a>` for a link, and headings in order. A `<button>` that doesn't submit a form has `type="button"`. Every form field has a label, and every image that carries meaning has `alt` text. A template has no inline `style` attributes. Styling goes in CSS.

## Bind Server Text Safely

Text from the server goes into a template through `{{ }}` binding, which escapes it. Use `ng-bind-html` only for markup the server has already cleaned, since anything else lets a script in.

## Show Only What Applies

Use `ng-if` to leave out what doesn't apply, and `ng-show` only for something that toggles often. Give `ng-repeat` a `track by` when its items have an id, so AngularJS doesn't rebuild every row when the list changes:

```html
<li ng-repeat="item in c.items track by item.sysId"><span>{{item.label}}</span></li>
```

## Never Build a New List Inside a Template Expression

A template expression must not call a function that returns a new array or object each time, such as `ng-repeat="item in c.getItems()"`. AngularJS sees a different value on every check, never settles, and throws an `infdig` error.

Compute the list into a property, and update the property when the data changes:

```html
<li ng-repeat="item in c.items"><span>{{item.label}}</span></li>
```

## Don't Rely on requestAnimationFrame Alone

A scroll or animation loop must not depend on `requestAnimationFrame` alone to finish, because the browser pauses it in a background tab. Race it against a `setTimeout` so the work always completes.