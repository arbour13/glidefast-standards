# Standards

GlideFast's standards for ServiceNow work and for the web apps we make, and the skills that make an AI tool follow them. This repo is the one place both are kept. Everything else reads from here.

## Standards

The full standards, written for people to read.

- [Scripting standards](scripting/README.md): every server and client script.
- [CSS standards](css/README.md): Service Portal and Employee Center styling. A first draft, not yet reviewed.
- [Design standards](design/README.md): the look and behavior of our own web apps, not portals. See every control and icon on the [component page](https://arbour13.github.io/standards/skills/design-standards/example.html). A first draft, not yet reviewed.

## Skills

A skill is a short set of instructions an AI tool loads so its work follows the standards from the start. Each is `skills/<name>/SKILL.md`, and a few have a file beside it that they use. Each coding skill covers one language.

| Skill | For | What it covers |
| --- | --- | --- |
| [JavaScript Standards](skills/javascript-standards/SKILL.md) | Architects and TCs | The rules an AI follows when it writes or reviews a ServiceNow script, server or client |
| [CSS Standards](skills/css-standards/SKILL.md) | Architects and TCs | The rules an AI follows when it writes or reviews portal styling |
| [HTML Standards](skills/html-standards/SKILL.md) | Architects and TCs | The rules an AI follows when it writes or reviews a widget template |
| [Fluent Standards](skills/fluent-standards/SKILL.md) | Architects and TCs | The rules an AI follows when it writes or reviews ServiceNow SDK Fluent code |
| [Design Standards](skills/design-standards/SKILL.md) | Anyone who builds an app | Making a web app look like one of ours, with the design tokens, the component styles, an example page, and a check for anything off the system |
| [Portal Review](skills/portal-review/SKILL.md) | Architects and TCs | Reviewing a live portal page by page with real clicks and keys, checking rules you state, then fixing and retesting what it finds |
| [Writing Standards](skills/writing-standards/SKILL.md) | Everyone in Delivery | Spelling, punctuation, and plain wording |
| [Technical Documentation Standards](skills/technical-documentation-standards/SKILL.md) | Architects and TCs | The sections of a technical design and how to fill them |
| [Process Documentation Standards](skills/process-documentation-standards/SKILL.md) | BAs and BPCs | The sections of a process document and diagram conventions |
| [Presentation Standards](skills/presentation-standards/SKILL.md) | Everyone | Building a deck on the company template, with its layouts and chart colors |
| [Time Sheet](skills/time-sheet/SKILL.md) | Everyone | Building your daily and weekly time sheet, hours and notes, from your commits, AI chats, calendar, email, and Slack |

Writing, presentations, portal review, the time sheet, the two documentation skills, and Fluent Standards have no longer standard behind them. The skill is the standard.

## Using the skills

**In Claude Code.** This repo is a public plugin, so anyone can install it. Run these once:

    claude plugin marketplace add arbour13/standards
    claude plugin install standards@standards

The skills then load in every project, when the work calls for them. To get later changes, turn on auto-update for the `standards` marketplace under `/plugin`, Marketplaces, or run `claude plugin marketplace update standards`.

**For everyone in a shared repo.** Add this to the repo's `.claude/settings.json`. Each person is asked once to trust it.

    {
      "extraKnownMarketplaces": {
        "standards": {
          "source": {
            "source": "github",
            "repo": "arbour13/standards"
          },
          "autoUpdate": true
        }
      },
      "enabledPlugins": {
        "standards@standards": true
      }
    }

**In Gemini or any other tool.** Copy the skill's text from the AI Enablement site, or from its file here, and save it as a skill or paste it at the start of a conversation.