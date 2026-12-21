---
name: portal-review
description: Reviews a live Service Portal or Employee Center portal page by page for visual, motion, keyboard, and consistency faults, checks it against rules built from its theme and rules the person states, then fixes and retests. Use when asked to review, test, sweep, or check a portal or theme, find UI issues, check that every link or button follows a rule, or check a portal before launch. Not for reviewing code.
---

# Portal Review

Find what a careful person would find by using the portal, not only what a script can measure. Most faults that get missed show only while something is changing, only from the keyboard, or only to the eye.

## Rules that always hold

- **Change no records.** Never submit or save a form, and never press a control that changes a record, such as Approve, Reject, Favorite, Checkout, or a dismiss that is remembered. List the ones you skipped. Ask before any exception.
- **Get permission to use the person's browser** before clicking or typing in it, and stay on the pages they agreed to. Put back anything you switch, such as light or dark mode, a search, or a filter.
- **Never call a page clean.** Say what you checked, what you didn't, and what you found. "Nothing found" is a result of the checks you ran, not a verdict on the page.
- **Never fix during the first pass.** Finish the list first, so a fix doesn't cut the looking short.

## 1. Agree on the pages

1. Build the list from the portal itself: its page records, every menu and footer link, the homepage's links, and the pages those lead to. Don't work from memory or from an earlier review's list.
2. For each page, find an address that shows real content: a filled list, a form with fields, a ticket with activity. Note where an empty state also needs a look.
3. Show the person the list, with the pages you can't open and why. Start when they approve it.
4. Mark the shared parts, such as the header, menus, footer, and dialogs. They get one full review, then a quick look on every other page, since a page's own styles can still break them.

Do two pages first and report them, so the person can correct the method before you spend time on the rest.

## 2. Build the rules from the theme

Do this before looking at any page, so the review has something to hold each page to.

1. **Read the theme**: its variables, its modes, and its style sheets. `node theme-values.js <variables file> <modes file>`, in this skill's folder, prints each variable's final value in each mode. A theme with no variables file is read from its style sheets and from the page.
2. **Write a rule for everything a page can show**, so no part of it is left without one:
   - **The theme's scales**: every color, text size, weight, line height, corner, border width, shadow, space, and duration it allows.
   - **Each kind of element**: headings, text, links, each button type, icon buttons, fields, lists, checks, switches, tabs, cards, panels, tables, tags, menus, dialogs, popovers, tooltips, the header, the footer, and each widget. Give its look at rest, hovered, focused, pressed, chosen, and disabled, in each mode.
   - **Layout** at each width, **motion** for each kind of change, and **behavior**, such as what Escape does.

   Start the motion rules from these, and change one only where the theme or the person says otherwise:
   - When a filter, sort, or tab changes a list, the old items fade out before the new ones show. The two are never on show together.
   - Every item in the new list comes in the same way, including one that was there before.
   - Everything comes in once. Nothing drops back, dims, or starts over on the way.
   - Tabs, titles, and filters hold still while a page loads.
3. **Check the theme against itself.** A theme can be wrong, so its values are not proof that a page is right. Look for text that is hard to read on its own fill, a hover lighter than its rest, two values for one job, and a state with no change.
4. **Ask about the rest.** Where the theme doesn't settle something, such as which links are buttons, or two of its values disagree, ask. Put every question in one numbered list, each with the answer you recommend and why. Don't guess, and don't ask what the theme already says.
5. **Show the person the rules and the questions, and stop.** Start the review when they have answered.
6. **Write the rules down** as section 6 says. Use `oneOf` for a scale, and `expect` or `like` for a kind of element. A rule a script can't check, such as one for motion or Escape, is kept in the same list and checked by hand. A rule that holds in one mode gets a `when`, a selector that matches only in that mode.

On each page, `ruleCheck.uncovered(rules)` lists what is on it that no rule covers. Write a rule for each, or ask. What most of one kind do is a lead for the rule, not proof of it.

## 3. Use each page

Cover every cell of this grid: light and dark, each at desktop (1440px or wider), tablet (about 820px), and mobile (390px). Do the full list below at desktop in one mode. In the other cells, look at the whole page, then open every menu, list, and dialog again.

Take a screenshot at each step and look at it. Real clicks and keys only: a click sent from a script skips hover, focus, and some of the portal's own behavior.

1. **Look.** Scroll from top to bottom slowly and take a screenshot of each screen.
2. **Click every control** that changes no record: tabs, filters, sorts, switches, menus, Show more, accordions, dialogs. Pick an option, not only open the list. Close each thing every way it can close: its button, Escape, a click outside, and opening something else.
3. **Look again after each click.** Compare the page with how it was before. Check that what you clicked is still there.
4. **Hover** each kind of card, link, button, and icon. Hover over a chosen item too, and look at the control you just clicked while the pointer is still on it.
5. **Keyboard.** Start from a fresh load. Tab to the end, then Shift+Tab back. Open each menu and list with Enter, Space, and the arrow keys, move through it, and leave with Escape. Every control is reachable, the ring is easy to see, the order matches the page, and focus returns to the control that opened something. Look at the ring with the control open, closed, and hovered, and on each fill it can sit on.
6. **Hurry.** Click a control twice quickly, switch between two menus before the first finishes, and scroll while something is open.
7. **First and last.** In a carousel, a menu, or a list you step through, go past the last item and back past the first. What works in the middle often breaks at the ends.
8. **Do it twice.** Leave a tab or close a menu, then come back. Motion and content can be right only the first time.
9. **Two things open.** Open one menu, search, or drawer, then another. Decide what should happen to the first.
10. **Search and filter** with a word that matches, a word that matches nothing, and then reset.
11. **Empty, loading, and error states.** Look at each one you can reach without changing a record, with counts at zero.

## 4. Record every change

Run `review-kit.js`, in this skill's folder, in the page after each load. It records every frame after each click and key press until the page settles, for at least 3 seconds. It follows everything on show, such as fills, borders, and boxes, and not only words. Run `rule-check.js` and `layout-check.js` too.

- `reviewKit.load(address, [1440])` records a page from its first frame, as a fresh load. Do this for every page, then open the same page from a link too, since the two draw in different ways. Allow about 13 seconds.
- `reviewKit.report()` lists what it saw since the last report. `reviewKit.focusLog()` lists where focus went and what ring showed.
- `reviewKit.slow(8)` runs motion eight times slower until `reviewKit.slow(1)`. Click, then take three or four screenshots in a row with no wait. Do this once for every kind of change on the page: a menu opening and closing, a tab, a filter, a dialog, and a carousel in the middle and at each end. Look at every corner, edge, shadow, and border in them. Check anything found this way again at normal speed.
- `reviewKit.freeze(300)` holds the page still 300ms after the next click until `reviewKit.thaw()`. For every filter, sort, tab, and view switch, take a screenshot held at three points: as the old content goes, between the two, and as the new comes in. Look at the whole panel, not only the part you expect to change. Numbers can pass while the picture shows the fault.
- `reviewKit.trace('.card')` lists how strong each match was and where it stood, moment by moment, in the last step. Use it to compare one list with another.
- `layoutCheck.run()` finds words over words, words against an edge, buttons out of place, and icon buttons that are not round inside a pill shape. `layoutCheck.pages(addresses, widths)` does it for many pages.
- `ruleCheck.hovers()` compares every control at rest and hovered, and lists those that don't change, get fainter, stay see-through, or become hard to read. Run it on each page, and again with each menu open and after choosing a tab or filter. Hover over each kind it lists.
- `reviewKit.frames(address, [390, 820])` shows a page at narrow widths side by side. Run `reviewKit.watchFrames()` once they load. Say in the report that these were narrow frames and not real devices.

| It says | It means |
| --- | --- |
| RESTART | Something dimmed, moved back, or took on its fill a second time on its way in |
| OVERLAP | Old and new content were on show in one place together |
| UNEVEN | Some items of a list came in with motion and others were just there |
| TWICE | The same words stood in two places at once for a moment |
| CLIPPED | A panel's shadow was cut off while it changed |
| TEXT | Words changed weight or size |
| SNAP | An icon turned or swapped with no motion |
| SLOW | Something took over half a second to move or resize |
| DIP | A shadow, border, corner, color, or opacity changed and then came back |
| BLINK | Something left the screen and came back |
| JUMP | Something moved or resized mostly in one frame |
| OVERSHOOT | Something moved past its place and returned. A turning icon reports this and is fine |
| VANISH | Something went away with no motion |
| POPIN | Something appeared with no motion |
| PHANTOM | Something showed only during the change |

Each is a lead, and each one gets an answer: a fault, or a reason it isn't. Repeat the step and look, at normal speed and slowed, before you decide. Don't drop one because it was brief, small, or seen only in numbers: brief and small is what people notice and scripts forgive. RESTART, OVERLAP, TWICE, UNEVEN, CLIPPED, TEXT, SNAP, and SLOW are nearly always real. Text that turns bold when chosen is still TEXT: the words grow and shift, so list it or ask. The tab must be in front: a hidden tab stalls motion. A step marked TOO FEW FRAMES proves nothing, so do it again.

## 5. Judge by eye, then measure

Look at every screenshot and ask:

- Do things of one kind look the same: cards, headings, buttons, hearts, links, and the words on them?
- Do edges line up: text with the box above, buttons with text, the page margin on both sides?
- Is anything too close, cut off, covered, doubled, or square where its neighbors are round?
- Is the space between things even, and does it match the rest of the portal?
- Does every box that should read as a box do so in both modes?
- Does a hovered or chosen item stay readable, and is its background solid where it covers something?

Then measure what the eye can't settle: text contrast (4.5 to 1, or 3 to 1 for large text), tap targets (24px at least), and sizes, spacing, and corners against the theme's own steps. Use a measuring script if the person has one. It backs up the looking and never replaces it.

### Compare behavior, not only looks

For each kind of control, such as menus, tabs, filters, dialogs, and cards, fill in a table with one row per place it appears, and put the table in the report. Press the same keys on every one, even when the first few worked:

- How it opens and closes, and how long each takes. Opening and closing should mirror each other.
- What each of Escape, Tab past the last item, Shift+Tab before the first, and the arrow keys does, opened by mouse and by keyboard, and what happens at the first and last item.
- The gap to the button that opened it, its padding, and its fill in each mode.
- What its icon does as it opens and as it closes. Read the chevron's angle frame by frame on every one, including select boxes, filter buttons, and the text editor: one that holds still or swaps is a fault wherever another one turns, and no SNAP reports it.

Where one differs from the rest, it is a fault or a question for the person.

### Compare with a portal that is right

Ask whether there is a portal, or a page of this one, whose motion the person likes. Record the same change there with `reviewKit.trace()` and set the two side by side: when the old goes, how long the gap is, how far and in what order the new comes in. Do this before proposing a fix for motion, and match it. Only read that portal.

## 6. Check the person's rules

People state rules as they go: "links in cards are ghost buttons", "every icon button fills on hover". Each one is checked on every page, in this review and every later one.

1. **Keep the rules.** They live in a file named `portal-rules.json`, one per portal, and one more for rules the person wants on every portal. Ask the person where to keep it the first time, and never put it in a client's repo unasked. Read it at the start of a review.
2. **Add a rule when one is stated**, in the person's own words, and say you added it. Ask when it's not clear what the rule covers or leaves out.
3. **Write the check.** Open a page that shows the thing. `ruleCheck.looks('a')`, from `rule-check.js` in this skill's folder, groups every link by how it looks, which shows what to cover and which one is right. Write the rule as that file's opening comment says:

   ```json
   {
     "rule": "Links in cards are ghost buttons, except links inside a paragraph",
     "find": ".card a",
     "except": "p a",
     "like": ".card .btn-ghost",
     "states": ["rest", "hover", "focus"]
   }
   ```

   A selector belongs to one portal's markup, so a rule for every portal keeps its words and gets its selectors again on each one.
4. **Prove the check.** Run it on one page and look at what it passed and failed. It should fail something you know is wrong. Fix the selectors until it does.
5. **Run it everywhere**, in light and dark: `ruleCheck.table(await ruleCheck.pages(rules, addresses, [1440, 820, 390]))`. Put a page that shows the right example first. Then run `ruleCheck.page(rules)` with each menu and dialog open, since the pages are checked with everything closed.
6. **Report each rule** as checked with a count, or as not tested. A rule that matched nothing has not passed.

A rule about behavior, such as "every menu closes on Escape", can't be checked this way. Keep it in the file with no selectors, and test it by hand on each page.

## 7. Get a second reviewer

After your own list for a page is written, give the page to a separate agent. Tell it the page, this skill, and the rules that always hold. Don't give it your list or say that one exists. Run it after you and not alongside, since two reviewers in one browser put each other's tabs in the background.

Check each thing it found that you missed, and add the real ones. If it keeps finding a kind of fault you miss, change how you check the next page.

## 8. Report

Write one report for the review, with a section per page:

- A grid of the six cells (two modes, three widths), each marked Checked, Partly, or Not checked, with the reason for the last two.
- The faults, worst first. Each has where it is, what happens, how to see it, which modes and widths show it, and a screenshot or a measurement.
- The controls you skipped because they change a record.
- Each stated rule, with how many places were checked and how many were wrong.
- The comparison tables from section 5.
- Each kind of recorder lead, with how many were faults and why the rest were not.
- A count of what the second reviewer caught that you missed.

Order by harm: can't do the task, can't read or reach something, looks broken, then inconsistent. Put anything that could be a deliberate choice in its own list of questions.

Send a short status line as each page finishes. Before saying a step worked, such as a publish or a deploy, see it finish.

## 9. Fix and retest

1. Group the faults by cause, and fix the shared cause once. Agree with the person on what to fix.
2. Fix in the theme's includes, not by changing or cloning a ServiceNow widget.
3. Once the change is on the instance, repeat the exact steps that found each fault, in every mode and width listed.
4. Look again at two other pages that use the same part, and at everything on the fixed page that the change could reach.
5. Mark each fault Fixed, Still there, or Not retested.

## 10. Learn from what was missed

When the person finds a fault you didn't, work out which step should have caught it and why it didn't. Then add one line to the list below, in general words with no client named, where you can edit this skill's source. Where you can't, give the person the line to add. Check the pages already reviewed for the same fault.

### Faults missed before

- Two chosen items showing at once while a list moves.
- Focus that lands on the wrong button, or nowhere, after a press.
- Tooltips that cover the thing they describe, or run on for paragraphs.
- A shadow, border, or rounded corner that disappears while a tab, menu, or popover is changing.
- Menu items or filters drawn twice for a moment.
- An empty panel that flashes when a control is clicked quickly.
- A corner that eases one way and not the other.
- Cards that snap to a new place where the rest of the portal slides.
- Motion that is far slower or faster than the same motion elsewhere.
- Text that changes size or weight when its item is chosen, so things beside it move.
- A chosen item whose words can't be read while the pointer is on it.
- Arrow keys and Shift+Tab that do one thing in one menu and another in the next.
- A focus ring that is hard to see on its background, sits off the edge, or changes between open and closed.
- A button that turns more see-through on hover.
- A menu that sits closer to its button than other menus do.
- A count that shows 0 where it should hide.
- Colors that each pass contrast but clash next to each other.
- Stray lines or slivers at the edge of a box.
- A chosen filter whose fill goes out and comes back as the widget draws it again.
- Old cards showing through the new ones as a filter changes.
- Cards that were there before a filter holding still while the rest move in.
- Cards that start to rise as a page loads, drop back, and rise again, because two scripts move them.
- Tabs that stand in the wrong place while the panel around them moves, then snap to the right one.
- A fault passed because only the words were measured, and it was the background that changed.
- Pages left out because the page list came from memory.
- Pages passed while they had no content on them.
