# Design Brief

## Direction

Editorial Yet Inviting — A clean, content-focused blog forum with editorial authority and warm accessibility for readers and strict role-based controls for creators.

## Tone

Modern editorial with restrained elegance; inspired by platforms like Substack and Medium. Minimal decoration, maximum clarity. Content takes center stage.

## Differentiation

Prominent blog cards with rich metadata (author, tags, likes, comments, view counts) create a sense of curated quality. Distinctive tag badges with underline accents instead of full fills make tagging feel intentional rather than decorative.

## Color Palette

| Token      | OKLCH         | Role                       |
| ---------- | ------------- | -------------------------- |
| background | 0.14 0.015 260 | Dark charcoal, cool base   |
| foreground | 0.94 0.01 260 | Warm off-white text        |
| card       | 0.18 0.015 260| Elevated content containers|
| primary    | 0.68 0.15 180 | Warm teal CTAs & accents   |
| accent     | 0.72 0.17 70  | Amber/gold highlights      |
| muted      | 0.22 0.02 260 | Secondary containers       |

## Typography

- Display: Lora — elegant serif for blog titles and hero headings
- Body: Figtree — refined sans-serif for content, labels, and UI
- Scale: Hero `text-5xl md:text-6xl font-bold tracking-tight`, h2 `text-3xl md:text-4xl font-bold tracking-tight`, label `text-xs font-semibold tracking-widest uppercase`, body `text-base md:text-lg`

## Elevation & Depth

Subtle layering through card backgrounds and minimal shadows. Cards elevated 1-2 levels from background; borders provide definition without visual weight. No shadows on content, only on interactive overlays.

## Structural Zones

| Zone       | Background                  | Border                 | Notes                                  |
| ---------- | --------------------------- | ---------------------- | -------------------------------------- |
| Header     | card (elevated)              | bottom subtle border   | Logo, nav, user menu — spacious layout |
| Blog Feed  | background, alternating muted | —                     | Cards on background, gap between posts |
| Sidebar    | card                        | right subtle border    | Desktop nav + filters + archives      |
| Footer     | muted / 50% opacity         | top subtle border      | Links, copyright, social icons        |

## Spacing & Rhythm

Large vertical breathing room (gap-8 to gap-12 between major sections). Card padding 1.5rem–2rem. Compact micro-spacing (gap-2 to gap-4) within blog metadata, tags, and author info. Alternating muted backgrounds for section rhythm.

## Component Patterns

- Buttons: Primary teal (`bg-primary text-primary-foreground`), secondary muted. Rounded `lg`. Hover: slight scale, border accent.
- Cards: Rounded `lg`, subtle top border, `bg-card` with `border border-border`. Hover: slight elevation via shadow increase.
- Badges: Tag badges use `border-b-2 border-accent` with muted background, creating underline accent. No full fill.
- Author metadata: Small avatar, name, date, role badge stacked horizontally or vertically depending on breakpoint.

## Motion

- Entrance: Card fade-in on page load, staggered (50ms delay between items)
- Hover: Subtle scale (1.02) on blog cards, shadow lift on buttons
- Decorative: None — all motion serves interaction clarity

## Constraints

- No gradients or decorative background elements
- No animations beyond 300ms easing (cubic-bezier 0.4 0 0.2 1)
- Tag displays must be scannable: max 5 tags per blog card inline, overflow scrolls
- Mobile-first responsive: stack author info and metadata below blog title on small screens

## Signature Detail

Tag badges with decorative bottom borders (instead of full background fill) signal intentionality and create a subtle visual identity that distinguishes BlogSpace from generic content platforms.
