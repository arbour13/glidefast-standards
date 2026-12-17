# standards repo

The one place GlideFast's standards and skills are kept. `README.md` says what is here and how people use it.

- **Edit standards and skills only here.** Other repos read from this one. Never edit their copies.
- **A skill agrees with its standard.** In `skills/coding-standards`, `SKILL.md` and `servicenow.md` follow `scripting/`, and `portal.md` follows `css/`. Change both in the same commit. The TypeScript, Svelte, and Python files have no longer standard behind them. Where they disagree, ask the user which is right.
- **After changing a skill that AI Enablement lists** in its `README.md`, run `node scripts/build-site.js` in `~/Projects/glidefast/ai-enablement`, which refreshes its generated copy of `skills/`, then commit and push that repo and republish its site as its `CLAUDE.md` says. The build copies only the skills that README lists. A skill that isn't about AI, such as `presentation-standards`, stays off that site, so never add it there.
- **Skills work in any AI tool.** Keep them short. Each has frontmatter (`name`, `description`), then the instructions. A skill that covers several areas keeps the shared rules in `SKILL.md` and one file per area beside it. No owner, version, or date line.
- **Nothing here names GlideFast inside a skill,** or names a client, a client's instance, or an application the user built, anywhere.
- **No `version` in `.claude-plugin/`.** Without one, people who installed the plugin get each new commit.
- **Stay on `main`.** Commit and push when the user asks.
- The writing rules in the `writing-standards` skill apply to every file here.