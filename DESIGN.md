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

<!-- impeccable:design-map -->

Name: Lucas Arango’s portfolio
Colors: primary: primary #111111; neutral: background #f7f7f3; error: destructive #b3261e; primary: primary-foreground #f7f7f3; primary: primary-dark #ecece6; primary: primary-foreground-dark #121211 (+17 more in the sidecar)
Fonts: Pixelify Sans (display, greeting, article-title, headline, portfolio-section, nav); Martian Mono (body, article-body, note, meta, footer-link)
Type sizes: display clamp(2.5rem, 12vw, 3.5rem), greeting clamp(2.5rem, 7.5vw, 3.125rem), article-title clamp(2rem, 8vw, 2.75rem), headline 1.3125rem, portfolio-section 1.625rem, nav 1rem, body 0.875rem, article-body 0.9375rem (+3 more in the frontmatter)
Spacing: 1 0.25rem, 2 0.5rem, 3 0.75rem, 4 1rem, 6 1.5rem, 8 2rem, 10 2.5rem, 12 3rem
Radius: none 0, line 0.25rem, tab 0.375rem
Components (7): Navigation tabs, Writing line item, Project line item, Text link, Section heading, Receipt rules, Question field
Map: src/app/theme.css
Map: src/app/globals.css
Map: PRODUCT.md
Map: ROADMAP.md
Full: .impeccable/design-full.md (read a section when you need its detail)
