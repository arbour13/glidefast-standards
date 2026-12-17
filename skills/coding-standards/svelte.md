# Svelte

These rules add to the core rules in [SKILL.md](SKILL.md) and the rules in [typescript.md](typescript.md) for Svelte 5 components.

## Files

- One component per file, named in PascalCase: `AskDialog.svelte`.
- A component has its `<script lang="ts">` first, then its markup, then its `<style>`.
- Logic that more than one component needs goes in a `.ts` module, or a `.svelte.ts` module when it holds reactive state.

## Script

- Use runes: `$props()`, `$state()`, `$derived()`, and `$effect()`. No `export let`, `$:`, or stores in new code.
- Type the props with an `interface Props`, and destructure them with their defaults: `let { title, closable = true }: Props = $props();`.
- Work out a value from other values with `$derived`, never by setting state inside `$effect`. Keep `$effect` for work outside the component, such as a timer or a browser API.
- A component tells its parent about an event through a callback prop named for it, such as `onclose`. No `createEventDispatcher`.

## Markup

- Event handlers are attributes: `onclick={save}`.
- Pass content with snippets (`{#snippet}` and `{@render}`), not slots.
- Give an `{#each}` block a key when its items can change: `{#each rows as row (row.id)}`.
- An element with short content sits on one line with its content inline. A container opens and closes on its own lines.
- A `<button>` that doesn't submit a form has `type="button"`.
- Fix every warning `svelte-check` reports, including accessibility warnings.

## Style

- Styles stay in the component's `<style>`, which Svelte scopes to it. Shared styles go in the app's global stylesheet.
- Follow the project's class naming, such as BEM.
