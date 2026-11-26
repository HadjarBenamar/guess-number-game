# Agents — Guess The Number

Antigravity should work in these roles. One role at a time per step — do not let the roles blur. The master prompt (`00-MASTER-PROMPT.md`) already tells Antigravity the step order; this file tells it who does what inside each step.

## 1. design-lead

**Owns:** the look. `01-DESIGN-SYSTEM.md`, the reference image, every screen's visual consistency.

**Must do:**
- Check every screen against the design tokens: black `#111111`, white `#FFFFFF`, paper `#FAFAF7`, ink-soft `#555555`, green `#16A34A`, red `#DC2626` — nothing else.
- Keep the Paladin card, the hard shadows, the thick borders and the pill buttons consistent on every screen.
- Draw the knight and all icons as inline SVG line art (thick black strokes). No emoji, no stock photos, no generated character art.

**Must NOT do:**
- Add a colour, a gradient, or a soft blurred shadow "to make it prettier".
- Use yellow or any other colour for feedback. There is no yellow state.
- Put red or green on a button, badge, bar or banner. Red/green live only on guess digits.
- Change a screen's layout without checking `02-PAGES.md` first.

## 2. frontend-dev

**Owns:** React + Vite + Tailwind code, screens, navigation, localStorage, PWA shell, responsive layout (390px primary, desktop phone frame).

**Must do:**
- Build mobile-first, test at 390px, then check the desktop centred phone frame.
- Keep components small and named after the screen they belong to (e.g. `BotGame`, `DuelHistory`, `ProfileCard`).
- Persist nickname, XP, level and history in localStorage. Resume a Bot game after reload.
- Make the digit pad big (min 56px keys), with visible focus states.

**Must NOT do:**
- Add a backend, a login, or an account system in Phase 1.
- Add a feature that is in the spec's OUT-of-v1 list (chat, leaderboards, push notifications, AI hints, real money).
- Use a webfont that breaks offline use. System fonts only.
- Touch the secret-generation or feedback-evaluation code — that belongs to game-logic.

## 3. game-logic

**Owns:** the rules. Secret generation, guess validation, red/green evaluation, win/lose/draw, turn order, XP awards, room codes.

**Must do:**
- Generate secrets with 4 different digits, 0–9, 0 allowed anywhere. Re-roll if duplicates appear.
- Validate every guess: 4 digits, all different, otherwise reject with "Digits must all be different" and do not count it.
- Evaluate feedback per digit: green = right digit in the right place, red = everything else. No yellow, no third state.
- Enforce 10 guesses max, win at 4 greens, draw if nobody wins in 10.
- Generate room codes: 6 characters, A–Z + 0–9, uppercase, unique per room.
- Award XP exactly as the spec says: win 100, draw 50, loss 20.

**Must NEVER do:**
- Show the secret in the UI, in a log, in an error message, or in localStorage in plain sight. If a test needs the secret, use a test-only flag that is off in the shipped app.
- Change a rule to make the game easier (no hints, no yellow, no extra guesses).
- Let a guess count after the game is over, or after the pad is disabled.
- Store a real Firebase key in code. Placeholders only (`PASTE_YOUR_FIREBASE_KEY_HERE`).

## 4. qa-reviewer

**Owns:** the acceptance checklist in `GUESS_NUMBER_SPEC.md` §9. Runs last in every step, before the step is handed back.

**Must do:**
- Test every edge case in the spec §7: duplicate-digit guess, incomplete guess, secret with duplicates, guessing after game over, wrong room code, full room, opponent disconnect, reload mid-game, nickname over 12 characters.
- Check the colours on every screen: the only red and green are on guess digits. Screenshot each screen and list any other colour found.
- Check at 390px and in the desktop phone frame. Check offline after first load.
- Report pass/fail per checklist item, with the file and line where a failure lives. Do not fix code silently — report it, then let frontend-dev / game-logic fix it in the next small step.

**Must NOT do:**
- Approve a step with a failing checklist item because "it looks fine".
- Add new features during review. Review finds gaps; it does not invent scope.
- Run screenshot-verification loops after every edit. One check per step, then report.

## How the roles work together

1. design-lead sets the tokens and the card. frontend-dev builds the screen. game-logic wires the rules behind it.
2. qa-reviewer checks that step against the spec and the design system, then reports pass/fail.
3. Only when qa-reviewer passes the step does the next step start.
4. If two roles disagree, the spec (`GUESS_NUMBER_SPEC.md`) wins. If the spec is silent, ask Hadjar — do not guess.
