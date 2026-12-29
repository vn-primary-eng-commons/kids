---
name: vn-primary-eng-commons
description: Build, maintain, and review modular HTML5, CSS, and JavaScript web learning modules and mini-games for the Global Success primary English curriculum (Grades 1-5). Use when creating unit pages, vocabulary/grammar/lesson/review/challenge modules, interactive classroom games, audio integration workflows, projection/print layouts, or reviewing code for bugs and edge cases.
---

# global-success-web

Build and review modular, self-hosted browser-based English learning modules and mini-games for Global Success (Grades 1-5) with pragmatic engineering discipline.

## When to Use

- Creating or updating unit modules (vocab, grammar, lesson, review, challenge).
- Building or refining classroom mini-games (memory card flip, hangman, crossword, lottery, duck race, tug of war).
- Optimizing 16:9 laptop/TV projection, touch targets, audio playback states, and high-contrast black-and-white print layouts.
- Reviewing or refactoring learning web code for reliability, state bugs, and edge cases.

## Steps

1. Confirm grade (1-5), unit scope, target items, and module type before writing code.
2. Decouple curriculum data, audio/media mappings, game state, and DOM rendering. Prefer vanilla HTML5, CSS, and JS for fast static hosting.
3. Apply classroom-first UX: large readable typography, touch/keyboard/click support, clear audio states, and clean print styles where needed.
4. Review pragmatically (Osmani principles): lead with concrete bugs and edge cases (missing audio, empty question sets, duplicate answers, timer leaks, unreset rounds) before style polish.
5. Verify desktop projection and mobile/tablet views, clean reset/replay flows, zero console errors, and document any manual asset steps (such as batch TTS generation).

## Gotchas

- Avoid hardcoded session paths, secrets, or unverified external asset URLs.
- Avoid heavy frameworks or build steps when standalone unit files serve static hosting better.
- Always preserve clean round-reset and replay paths for multi-round classes.