# glidefast-standards repo

The one place GlideFast's standards and skills are kept. `README.md` says what is here and how people use it.

- **Edit standards and skills only here.** Other repos read from this one. Never edit their copies.
- **A skill agrees with its standard.** `skills/javascript-standards` follows `scripting/`, `skills/css-standards` and `skills/html-standards` follow `css/`, and `skills/design-standards` follows `design/`. Change both in the same commit. `skills/fluent-standards` has no longer standard behind it. Where they disagree, ask the user which is right.
- **After changing a skill that AI Enablement lists** in its `README.md`, run `node scripts/build-site.js` in `~/Projects/glidefast/ai-enablement`, which refreshes its generated copy of `skills/`, then commit and push that repo and republish its site as its `CLAUDE.md` says. The build copies only the skills that README lists. A skill that isn't about AI, such as `presentation-standards`, stays off that site, so never add it there.
- **Skills work in any AI tool.** Keep them short. Each has frontmatter (`name`, `description`), then the instructions. Each coding skill covers one language and stands alone, so a rule they share, such as single quotes, is written in each. Change a shared rule in every skill that has it. No owner, version, or date line.
- **This repo is public, and it is GlideFast's.** Only what is GlideFast's goes here.
- **The design system is for internal apps only,** never client work or an app that will be sold.
- **Nothing here names GlideFast inside a skill,** except the logo's own words in `design-standards`, or names a client, a client's instance, or an application the user built, anywhere.
- **No `version` in `.claude-plugin/`.** Without one, people who installed the plugin get each new commit.
- **Stay on `main`.** Commit and push when the user asks.
- The writing rules in the `writing-standards` skill apply to every file here.