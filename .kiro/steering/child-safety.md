# Nevermore — Child Safety and Product Principles

This document defines the non-negotiable safety and product principles for Nevermore. Every feature, interaction, and piece of content must be reviewed against these principles before shipping.

**Target audience: children aged 5–8.**

---

## Prohibited Visual Content

The following must never appear in Nevermore under any circumstances:

- Jump scares or sudden frightening visuals
- Gore, blood, violence, or injury imagery
- Horror imagery (not to be confused with the gothic-fairytale aesthetic, which is friendly)
- Characters designed to be frightening to children
- Realistic depictions of death, danger, or threat

The gothic-fairytale aesthetic is **warm and curious, not threatening**. Dark colors and spooky imagery are acceptable; fear-inducing content is not.

---

## Prohibited Mechanics

- **Punishment mechanics**: no content is locked behind failure, no negative consequences for wrong answers
- **Time pressure**: no countdowns that cause stress; puzzles have no time limits
- **Public leaderboards or social comparison**: children do not compete against other children
- **Failure penalties**: incorrect answers are met with gentle encouragement, never negative feedback
- **Repetitive forced failure loops**: children are never stuck in a loop they cannot exit

---

## Prohibited Features

- **Advertisements**: no ads of any kind, including promoted content, affiliate links, or sponsored characters
- **Real-money transactions**: no in-app purchases, premium content, or virtual currency
- **Public chat**: no real-time communication with strangers
- **Unrestricted AI conversations**: no open-ended language model chat interface that a child can steer
- **User-generated content sharing**: children's work is private unless explicitly shared with a parent
- **External links**: no links that take children outside the application

---

## WCAG 2.1 AA Compliance

Accessibility is a **hard requirement**, not a goal. Every component and screen must meet WCAG 2.1 AA from the moment it is built.

Required from day one:

- Minimum contrast ratio 4.5:1 for normal text, 3:1 for large text
- All interactive elements meet 44×44px minimum touch target (WCAG 2.5.5)
- Visible focus ring on all interactive elements (WCAG 2.4.7)
- `lang="en"` on the `<html>` element
- `prefers-reduced-motion` respected for all animations
- All images and SVGs have descriptive `alt` or `aria-label` text
- Screen reader compatible ARIA roles on all interactive and informational components

---

## Age-Appropriate Language and Feedback

- Use simple, warm, encouraging language a 5-year-old can understand
- Morrow (the guide) speaks like a kind, curious friend — not a teacher or authority figure
- Positive reinforcement only: celebrate what children got right before gently addressing what they can try again
- Avoid words like "wrong", "failed", "mistake" — use "try again", "almost!", "let's explore another way"

---

## Audio Safety Rules

- **No sudden loud sounds** — all SFX must peak at or below ambient music volume
- **Thunder must be distant and rolling** — never a sharp crack or startling boom
- **Incorrect answer feedback is gentle** — never a buzzer, alarm, klaxon, or failure jingle; use a soft low tone
- **No horror audio tropes**: no screaming, sudden silence followed by noise, heartbeats, or creaking
- **All audio loops must be seamless** — loop points trimmed to avoid clicks or pops
- The game must be fully usable without sound: no instruction or game state is communicated through audio alone

---

## Privacy

- No personal data collection from children
- Progress is saved locally (localStorage) only — never transmitted
- No analytics that identify individual children
- No third-party tracking scripts
- Explorer profiles (Spec 05) store a name or nickname and a lantern choice in localStorage only. They are never transmitted, logged or shown outside the selection screen and the explorer's own lantern.
