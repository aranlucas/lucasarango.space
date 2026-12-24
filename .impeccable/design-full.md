---
name: "Lucas Arango’s portfolio"
description: "A one-bit thermal receipt from a Seattle engineer."
colors:
  background: "#f7f7f3"
  foreground: "#111111"
  card: "#fbfbf8"
  primary: "#111111"
  primary-foreground: "#f7f7f3"
  secondary: "#ebebe5"
  muted-foreground: "#5a5a56"
  accent: "#e4e4dd"
  accent-foreground: "#111111"
  destructive: "#b3261e"
  border: "#c8c8c1"
  leader: "#8e8e88"
  background-dark: "#121211"
  foreground-dark: "#ecece6"
  card-dark: "#181817"
  primary-dark: "#ecece6"
  primary-foreground-dark: "#121211"
  secondary-dark: "#222220"
  muted-foreground-dark: "#a3a39c"
  accent-dark: "#2a2a28"
  destructive-dark: "#f2867a"
  border-dark: "#3b3b38"
  leader-dark: "#6a6a65"
typography:
  display:
    fontFamily: "Pixelify Sans, Martian Mono, Martian Mono Fallback, monospace"
    fontSize: "clamp(2.5rem, 12vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1
  greeting:
    fontFamily: "Pixelify Sans, Martian Mono, Martian Mono Fallback, monospace"
    fontSize: "clamp(2.5rem, 7.5vw, 3.125rem)"
    fontWeight: 700
    lineHeight: 1
  article-title:
    fontFamily: "Pixelify Sans, Martian Mono, Martian Mono Fallback, monospace"
    fontSize: "clamp(2rem, 8vw, 2.75rem)"
    fontWeight: 700
    lineHeight: 1.05
  headline:
    fontFamily: "Pixelify Sans, Martian Mono, Martian Mono Fallback, monospace"
    fontSize: "1.3125rem"
    fontWeight: 600
    lineHeight: 1.3
  portfolio-section:
    fontFamily: "Pixelify Sans, Martian Mono, Martian Mono Fallback, monospace"
    fontSize: "1.625rem"
    fontWeight: 600
    lineHeight: 1.3
  nav:
    fontFamily: "Pixelify Sans, Martian Mono, Martian Mono Fallback, monospace"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1
  body:
    fontFamily: "Martian Mono, Martian Mono Fallback, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.75
  article-body:
    fontFamily: "Martian Mono, Martian Mono Fallback, ui-monospace, monospace"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.8
  note:
    fontFamily: "Martian Mono, Martian Mono Fallback, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.7
  meta:
    fontFamily: "Martian Mono, Martian Mono Fallback, ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    lineHeight: 1.75
    letterSpacing: "0.1em"
  footer-link:
    fontFamily: "Martian Mono, Martian Mono Fallback, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.75
    letterSpacing: "0.08em"
rounded:
  none: "0"
  line: "0.25rem"
  tab: "0.375rem"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "6": "1.5rem"
  "8": "2rem"
  "10": "2.5rem"
  "12": "3rem"
components:
  nav-tab:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    typography: "{typography.nav}"
    height: "44px"
  nav-tab-current:
    backgroundColor: "{colors.foreground}"
    textColor: "{colors.background}"
    typography: "{typography.nav}"
    rounded: "{rounded.tab}"
  line-item:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.line}"
    height: "44px"
  line-item-active:
    backgroundColor: "{colors.foreground}"
    textColor: "{colors.background}"
    rounded: "{rounded.line}"
  line-note:
    textColor: "{colors.muted-foreground}"
    typography: "{typography.note}"
  text-link:
    textColor: "{colors.foreground}"
    typography: "{typography.body}"
  ask-panel:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    width: "26rem"
  game-link:
    textColor: "{colors.foreground}"
    typography: "{typography.nav}"
    height: "44px"
---

# Design System: Lucas Arango’s portfolio

## One-bit receipt

The site is a thermal till receipt from a Seattle engineer: one narrow column of itemized work and writing. The receipt supplies dashed and double rules, dotted leaders, and uppercase metadata. HyperCard supplies dithered artwork, bitmap headings, and pressed states that invert to solid ink. The owner rejected earlier systems-atlas and cream-and-serif notebook directions as busy and over-designed; retain the single column and personal voice.

Use ink and paper on reading surfaces. Express emphasis through inversion, weight, case, and rules. Dark mode exchanges paper and ink. Career Dig keeps its daylight palette. Uppercase belongs to metadata, while headings and prose use sentence case. Pixelify Sans supplies bitmap headings; condensed Martian Mono supplies the receipt’s printing. Token values and component metrics above support design tooling; runtime styles live in [theme.css](../src/app/theme.css) and [globals.css](../src/app/globals.css).

Martian Mono Fallback uses metric-adjusted local Arial while the receipt font loads, minimizing layout shifts.

## Composition and interaction

- Keep reading routes in one centred column. Dotted leaders and flush-right quantities provide horizontal structure; article Older/Newer navigation can share a row.
- Homepage and résumé section headings use the larger portfolio-section size on screen. Print the full profile URLs in the résumé and use network names on screen.
- Keep availability and a résumé link in the first viewport so hiring visitors can reach professional details without scrolling. Résumé section breaks should read larger than the space between roles; compact internships and selective Ask prompts keep experience readable.
- Use linked line items for work and writing, with reverse-print hover and visible keyboard focus. Source links remain available beneath project descriptions.
- A project page reads like an article: name, status, what it is, then its links as line items. Its current status carries the date it was last checked, because posts keep the day they were written.
- A post’s foot prints Read next above Older and Newer: its project, then at most two related posts. Leave the section out when nothing is related.
- Keep surfaces flat and square, with a small radius for inverted tabs and active rows. The Ask panel is a bordered sheet; avoid shadows, gradients, pill badges, and project cards.
- On wider screens, place the Cascades landscape beside the greeting. Stack it above the greeting on phones. Keep the availability line and résumé action together between dashed rules.
- Print one-bit artwork with crisp dither patterns. The peak’s stepped entrance must respect reduced motion.
- Link to Career Dig from the résumé and footer without prefetching the game. The island fills the viewport at `/game`. It carries the receipt’s pixel lettering into a blue sky, with gold for the dig action and sparkles over buried finds.
- Print writing topics as a row of tabs under the search: the current one inverts like the nav’s, and the row wraps on narrow paper. Topic chips and badges stay out.
- The footer’s code is a real QR for the site. It always prints dark modules on a light patch with its quiet margin, the form a reader expects; in dark mode the patch inverts, not the modules.
- A post read to the end prints one line at its foot and a line on the reader’s receipt at `/receipt`. The receipt stays in the reader’s browser, out of the navigation and out of search indexes.
- Keep Ask outside the primary navigation and compact on narrow screens so it covers less of the reading column. Closing its sheet retains the conversation and draft and returns focus to the launcher; the transcript runtime stays lazy.

[PRODUCT.md](../PRODUCT.md) defines content and accessibility constraints. [ROADMAP.md](../ROADMAP.md) defines proposed product work.
