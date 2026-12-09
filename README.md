# diane
 A local, React and TypeScript visualizer built to oversee component and token usage in large Agent workflows. An essential tool for Design System development in the AI age. Built with React and Tauri
 
> Status: planning. Items marked **(unverified)** need a spike before relying on them.

## What it is

- A **visualizer and working layer**, not an agent runner. Agents use it as a middleman over MCP.
- **Local only**, nothing added to the repo by default, macOS + Linux.
- **React + TypeScript only** for now.
- Main value: know the second something starts going wrong, without being overstimulating.

## Core ideas

| Concept | Meaning |
|---|---|
| **Project** | One per repo or directory. Saved locally. |
| **Isolation** | A focused workspace on one component: live render, notes, todos, links, and a recipe to get back to it. |
| **Library sources** | Where components come from: a directory, a package, both, or neither (auto-discover). Packages are read-only. |
| **Lens** | One overlay at a time on an Isolation (raw HTML elements, origin outline, overflow, violations). |
| **Idea inbox** | Parking lot for ideas. Promoting one into an Isolation todo is the gate before it reaches an agent. |

## Stack

| Area | Choice |
|---|---|
| Shell | **Tauri 2** (not Electron: smaller, system webview) |
| Sidecar | Node, with the TypeScript compiler API or ts-morph for type-aware scanning |
| UI | React + Vite + **Base UI** (unstyled), CSS Modules, `tokens.json` |
| Workbench | **Storybook**: every UI component has a story; used for tweaks and branch demos |
| Rendering | Live iframe through a local proxy, clipped to the component |
| Storage | JSON + `.md` notes in the app data dir; rebuildable derived cache |
| Agents | MCP server, with hooks and skills registered at user level |

## Structure

```
src/
  components/
    Button/
      Button.tsx          Base UI wrapper
      Button.module.css   styles from token variables only
      Button.stories.tsx  required for every component
      index.ts
  tokens/
    tokens.json           source of truth for design tokens
    tokens.ts             writes tokens as CSS variables (--color-bg, --space-2)
  styles/global.css
  App.tsx
  main.tsx
.storybook/               loads tokens + global.css
src-tauri/                Tauri shell (Rust)
```

Run: `bun run tauri dev` (app), `bun run storybook` (components on :6006).

## MVP

**Loop:** open project, scan, pick a component, open its Isolation, apply a lens, add notes and todos, an agent reads it over MCP.

**In:** project setup, static scan, components tab, Isolation view (clipped iframe, no-flash refresh, two lenses), Isolation storage, read-mostly MCP, swap compatibility report.

**Later:** compare mode, branch/worktree linking, edit-blocking hooks (first priority after MVP), templates and mini editor, bundled skills, captured-state stories.

## Next steps

1. **Spike:** proxy + injection against a fixture Vite app. Pass means HMR still works and a component's rect can be found and clipped.
2. **Contracts:** schemas for Isolations, the component registry, and MCP tools. Review them by hand.
3. **Parallel slices:** scanner, UI shell, Isolation view, MCP server.

---

## Details

<details>
<summary><b>Isolations and recipes</b></summary>

- Shows only the focus set as a cluster on a dotted canvas.
- The focus set (component, children, consumers) is also the default **scope lease** for guardrails.
- Contains: focus components, `.md` notes, links (Figma, Jira, PRs), nested todos, recipe, branch/worktree link.
- Agents can open Isolations via MCP. Expose only the active Isolation and its current todo.
- Agents *propose* todos as done; I confirm. Agent-written items are marked.
- **Recipe** = route + selector + captured props/state. Functions become named stubs. On open, validate saved props against current types and flag drift.
</details>

<details>
<summary><b>Rendering</b></summary>

**MVP:** live iframe through a proxy, clipped to the component via an injected React hook. HMR works for free. For no-flash manual refresh, load a second hidden iframe, restore clip and scroll, then swap.

Proxy needs: HMR websocket passthrough, stripping frame-blocking headers, injecting before app scripts.

**Later:** re-mount the component in the same document with captured props (needed for stories; **unverified**), or a tool-owned Vite entry (Vite only).

Unverified: React 19 source mapping, Vite version coverage, Linux webview (WebKitGTK) behavior.
</details>

<details>
<summary><b>Data and storage</b></summary>

- **Authored (source of truth):** JSON per Isolation, a project registry, sibling `.md` notes.
- **Derived (rebuildable):** SQLite or in-memory. Reference counts, blast radius, scan results.
- **Location:** app data dir, keyed by repo identity (remote URL + root, or root commit) so worktrees share a project.
- **Stable component ids** are the hardest problem. Use git rename detection and fuzzy matching on exports/props, and show an "orphaned" state instead of dropping notes.
</details>

<details>
<summary><b>MCP and guardrails</b></summary>

Tools: `open_isolation`, `get_isolation`, `list_components`, `get_component`, `get_rules`, `check_scope`, `get_template`, `add_note`, `add_todo`, `propose_todo_done`.

Also a static AGENTS.md-style export and a few bundled skills. Registration should go in user-level settings or a git-ignored local file **(verify)**.

Guardrails: a hook enforces the Isolation's scope (allowed, read-only, off-limits). Snowball signals: edits out of scope, blast radius outgrowing the diff, churn on one file, new dependencies, tests edited with the code they cover.

Status strip is green / yellow / red with at most about 3 alerts, written as plain sentences.
</details>

<details>
<summary><b>Swap (no agent)</b></summary>

Swap a usage for a compatible component (Button to Link, Badge to Chip). Compatibility is a type check: are the props passed assignable to the candidate? Result: clean, needs renames, or breaks.

Start with a read-only report. Then apply with a diff preview, a warning on uncommitted changes, and one-click revert. Pick usages from the static references list, not by clicking in the iframe.
</details>

<details>
<summary><b>PR and compare (post-MVP)</b></summary>

- PRs and branches link **per Isolation**. Link existing worktrees; don't create them.
- "Review PR" maps a diff to changed components and drafts Isolations.
- Compare, cheapest first: static prop/export diff, side-by-side iframes, overlay modes, cached screenshots.
- Costs: two dev servers, worktrees need their own `node_modules`, recipes break on renames.
</details>

<details>
<summary><b>Stack decisions in full</b></summary>

**Decided:** Tauri 2, React + Vite, Base UI + CSS Modules + `tokens.json`, Storybook, live clipped iframe, JSON + md storage, MCP with user-level registration.

**Proposed (not confirmed):** Node sidecar with TS compiler API or ts-morph, TypeScript MCP SDK, zod schemas, CodeMirror 6 editor, Zustand, SQLite for derived data, plain CSS transforms for the canvas, Playwright and golden snapshots for tests.

**Rejected:** Electron (size, performance), TUI (can't render a live canvas), node graph as the main view (overstimulating), YAML (JSON is written constantly).

**Open:** how to package the Node sidecar for distribution; assume Node is installed for the MVP.

**Risks:** Linux webview differences, proxy fragility beyond Vite, TypeScript scan speed on large repos.
</details>

<details>
<summary><b>Build process</b></summary>

1. Setup: build repo, Storybook with a story per component, a messy fixture app, PRODUCT.md, DECISIONS.md, short CLAUDE.md, test tooling.
2. Spike: proxy + injection. Gate: go or no-go by hand.
3. Contracts: agent drafts schemas, I review line by line.
4. Parallel slices, each in its own worktree with a task file (goal, allowed files, acceptance criteria, must-nots).
5. Per slice: agent builds and self-checks, a fresh session reviews the diff, I run it.
6. Integrate one slice at a time, then dogfood on its own repo.

Rules: no commits to main, never weaken tests, contract changes need a DECISIONS.md entry, extra review for anything writing to a user's repo, slices reviewable in about 20 minutes.
</details>

<details>
<summary><b>Related tools</b></summary>

- **Termic** (termic.dev): closest shape (projects and tasks, Tauri + React). Process-centric; this is structure-centric.
- **Dessn** (dessn.com): cloud design canvas on a real codebase, with consistency audits. Steal the "N variants, here's what differs" report.
- **Cursor Design Mode, Onlook, Feega:** click-to-edit on a running app.
- **Arbor, Codegraph, Cartograph, ReactGraph, HookLens:** dependency and component graphs. Lesson from Arbor: show confidence on edges, since "zero blast radius" can mean "unknown."
- **Hawkeye, AgentLint, BUER, agent-spy:** agent monitoring and guardrails.
- **Cursor and Claude:** an own Anthropic key works in the local IDE; whether Design Mode honors it is unconfirmed. Requests route through Cursor's servers, so check org data rules.
</details>

<details>
<summary><b>Naming</b></summary>

**Diane**: Agent Cooper dictates notes into a recorder addressed to Diane, like notes and context held for agents over MCP. Earlier candidate: Bookhouse. Others: Log Lady, Doppel, Redroom.

Fun vocabulary: Isolations as Red Rooms, raw-HTML lens as "the owls are not what they seem," swap suggestions as Doppelgängers, scope blocking as the Bookhouse Boys, idea inbox as the Roadhouse. Twin Peaks is trademarked, so clear or change terms before any public release. Check npm and crates.io for name availability.
</details>

<details>
<summary><b>Open questions</b></summary>

- Where do design tokens live (Tailwind config, CSS variables, a tokens file)?
- Do components need providers or context to render? Vite or Next?
- Enforce scope with blocking hooks first, or alert only?
- How does a user pick "where this component renders" to reach a live Isolation?
</details>
