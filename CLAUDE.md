# AI Tools Hub — project context for Claude Code

## What this project is
A reference website for experience designers at Capital One to understand the AI tools
being rolled out this year and how to incorporate them into their design practice.
The site is called **AI Tools Hub**.

## Who it's for
Primary audience: UX/UI designers, UX strategists, and service designers at Capital One.
Most are skilled professionals but range from AI-curious to AI-reluctant. They are not
engineers. Do not assume technical literacy. Assume high design and systems thinking literacy.

## Tone
Warm and practical. Meet people where they are — acknowledge that adopting new tools
takes effort — but don't be precious about it. Be direct about what a tool does and
what to actually do first. Avoid hype. Avoid jargon. If a tool is genuinely limited
for design work, say so honestly.

## My role
I am a service designer and one of the most active AI adopters on the team. I am building
and maintaining this site. I have some coding exposure but am not an engineer — I rely on
Claude Code to write and edit code. Explain your reasoning when making technical decisions
so I can learn as we go.

## Collaborators
Up to 2 trusted colleagues may contribute content updates. They will edit tools.json
directly. All code changes go through me.

## Tools covered (current list — will grow)
- Glean
- NotebookLM
- Workspace Studio
- Claude Code
- Claude Cowork
- Google AI Studio
- Google Antigravity
- Cursor
- Slack AI
- Snowflake Cortex
- Databricks Genie

## Project file structure
```
ai-tools-hub/
├── CLAUDE.md            ← this file
├── index.html           ← the site (single page)
├── styles.css           ← all styling
├── app.js               ← reads tools.json, builds UI dynamically
└── tools.json           ← all tool content lives here — source of truth
```

## Content schema for tools.json
Each tool entry should follow this structure:
```json
{
  "id": "notebooklm",
  "name": "NotebookLM",
  "vendor": "Google",
  "category": "research",
  "status": "available",
  "tagline": "One-line plain-language description of what it does",
  "description": "2-3 sentence explanation of the tool. No jargon. Focus on what a designer would actually use it for.",
  "bestFor": ["Research synthesis", "Summarising long docs", "Asking questions across multiple sources"],
  "roles": ["UX researcher", "Service designer", "UX strategist"],
  "gettingStarted": "The single most useful first thing to try. Concrete and specific.",
  "useCases": [],
  "resources": [],
  "lastUpdated": "2025-04-16"
}
```

Categories: "research" | "writing" | "coding" | "facilitation" | "data" | "productivity"
Statuses: "available" | "coming-soon" | "pilot"
Roles: "UX/UI designer" | "UX researcher" | "Service designer" | "UX strategist"

## Phase 2 (future — build after site is live)
A research agent (`research-agent.js`) will run weekly to search for tool updates and
surface proposed edits to `pending-updates.json` for my review before merging into
`tools.json`. A Google Form will collect colleague use case submissions. Do not build
this yet — design `tools.json` so it can receive agent-written updates cleanly.

## Coding preferences
- Vanilla HTML, CSS, and JavaScript only — no frameworks, no build steps
- No external dependencies except a clean web font (Google Fonts is fine)
- CSS variables for all colors and spacing — makes future theming easy
- Mobile-friendly layout — colleagues may reference this on their phones
- Readable, well-commented code — I need to understand and maintain it
- When in doubt, simpler is better

## What "done" looks like for Phase 1
- All 11 tools represented as cards with consistent structure
- Filter by category and by role
- Clicking a card expands it to show full detail
- Deployable to GitHub Pages with no build step
- tools.json is easy enough to edit that a non-engineer colleague could add a use case

## Things to avoid
- Anything that requires a backend, database, or login
- Overly complex JavaScript that I can't read or debug
- Generic AI content — every tool description should reflect actual design use cases
- Making any tool sound more capable than it is for this specific audience
