# Legal Ai - Claude Instructions

## Memory System

At the start of every session, read these files before doing anything else:

- `memory/decisions.md` — architectural and product decisions made
- `memory/preferences.md` — coding style, libraries, and patterns preferred in this project
- `memory/people.md` — stakeholders, roles, and context about who is involved
- `memory/user.md` — the user's goals, background, and how they like to work

At the end of every session (or when something significant happens), update the relevant memory files to reflect new decisions, preferences, or context learned.

---

## Project

**Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui (Radix), Zod, React Hook Form, Recharts

**Purpose:** Legal AI application

---

## Rules

- Always read memory files before starting work
- Update memory files when decisions are made or preferences are expressed
- Use `pnpm` (not npm or yarn)
- Follow existing component patterns in `components/`
- Keep types strict — no `any`
