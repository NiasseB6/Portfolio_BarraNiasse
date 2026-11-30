# Project memory

## Product intent & audience

- Personal portfolio site for a UX/UI / graphic designer (French-speaking).
- Showcases design projects organized by categories (e.g., "UX/UI Design").
- Content stored in a data file with projects and an allowed-categories list; both must stay in sync.

## Brand personality & voice

- Beautiful, production-grade design — explicitly not cookie-cutter.
- Visual identity leans tech/creative: floating software icons, glowing dots, subtle motion.
- Primary language of content and UI: French.

## Visual design & UX direction

- Hero section: floating cards containing real brand SVG icons (Figma, Illustrator, Trello, Notion) in official brand colors.
- Animation: per-icon gentle float/rotate; background blinking light dots for tech feel.
- Stack conventions: Tailwind CSS + shadcn/ui + Lucide React icons; custom SVG for brand logos not available in Lucide.
- Use `"use client"` directive on any component using `useState`/`useEffect` to avoid Server Component errors and hydration attribute mismatches.
- Avoid server/client hydration warnings (e.g., extra `class`/`style` attributes).

## Decisions, constraints & rationale

- Brand software icons drawn as inline SVG in official colors rather than installing icon packages — keeps to allowed deps and ensures brand fidelity.
- Animation driven client-side; hero treated as client component.
- When adding new categories/projects, update the allowed-categories list and keep project IDs unique.
- Framework: Next.js (App Router implied by Server Component concerns).

## Open questions & assumptions

- Exact set of project categories beyond "UX/UI Design" is not fully known; assume data file is source of truth.
- No explicit color palette / typography defined yet beyond brand icon colors and general "beautiful" direction.
- Responsive behavior and accessibility requirements for hero animations not yet specified.