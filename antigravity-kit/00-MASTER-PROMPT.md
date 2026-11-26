Before doing anything, show me your full plan and wait for my approval.

Build the Guess The Number app from the files in this project. Read them in this order before you plan anything:

1. `GUESS_NUMBER_SPEC.md` — the full spec. The rules, modes, levels, edge cases and acceptance checklist are the source of truth. If this prompt and the spec disagree, the spec wins.
2. `antigravity-kit/01-DESIGN-SYSTEM.md` — the only colours, fonts, borders and card styles allowed.
3. `antigravity-kit/02-PAGES.md` — every screen, its layout, components and states.
4. `antigravity-kit/03-AGENTS.md` — the roles to use and what each must never do.
5. `design-refs/ref-1-broken-swords-paladin.jpg` — the design reference. Black-and-white line art, Paladin card, "BROKEN SWORDS". This is the look.

## The game in one paragraph

A 4-digit guessing game (Bulls & Cows style). Secret is 4 different digits, 0-9, 0 allowed anywhere. Max 10 guesses per player. First to 4 greens wins. Feedback per digit: GREEN = right digit in the right place, RED = everything else (wrong digit, or right digit in the wrong place — there is NO yellow). The whole app is black-and-white line art, and red and green appear ONLY as guess feedback. Every guess is stored in history with its per-digit red/green, and in a duel you can see your guesses AND your opponent's guesses. Modes: Vs Bot, Pass-and-Play on one phone, and Friends Online with a 6-character room code.

## Working rules — follow these on every step

- One small step at a time. Build one step, show me the diff / changed files, then stop and wait for my approval before the next step.
- No screenshot-verification loops. Apply code changes directly, do not run screenshot checks after every edit.
- I read every diff. Explain each change in plain language before you make it if it is not obvious.
- Never show the secret number in the UI, in logs, or in localStorage in plain sight.
- Never invent a colour, a screen, or a feature that is not in the spec. If the spec is silent, ask me — do not guess.
- No backend in Phase 1. localStorage first. Firebase is Phase 2 only, with placeholders I fill myself — never ask me to paste a real key in chat.
- Credit-saving: keep each step small, do not redo work from earlier steps, do not re-read files you have already read unless they changed.

## Steps — in this exact order

### Step 0 — Setup + design tokens
Scaffold React + Vite + Tailwind (TypeScript). Mobile-first, 390px primary, desktop centred phone frame (max-width ~430px). PWA shell. Create the design tokens from `01-DESIGN-SYSTEM.md` only: black #111111, white #FFFFFF, paper #FAFAF7, ink-soft #555555, green #16A34A, red #DC2626. No other colours. System fonts only, no webfont dependency. Thick 2-3px black borders, hard shadows, rounded cards. Verify the app runs and the home shell renders in black-and-white.

### Step 1 — Home / mode select + profile card
Home screen from `02-PAGES.md` §1: mode select (Vs Bot / Friends Online / Pass-and-Play), Play button, and the Paladin-style profile card (title, level, XP, XP bar with floor → next threshold, INCREASE LEVEL button, disabled unless the threshold is reached). Nickname only, no login, stored in localStorage. Level/XP rules from the spec §5: win 100 XP, draw 50 XP, loss 20 XP; thresholds Lv1 0, Lv2 1000, Lv3 3000, Lv4 5000 Paladin, Lv5 12000, Lv6 25000.

### Step 2 — Vs Bot game
Bot game screen from `02-PAGES.md` §2: bot picks a secret (4 different digits), 4-digit input pad with big keys, Guess button (disabled until 4 digits), feedback row red/green per digit with ✓/✗ labels, guesses left (10), history list (newest first, guess number + digits + red/green). Reject duplicate-digit guesses with "Digits must all be different" and do not count them. Win at 4 greens, lose at 10. Persist game + history in localStorage, resume after reload. No hints in v1.

### Step 3 — Online duel + Pass-and-Play (Phase 1 duel first, then online)
First build Pass-and-Play on one phone using the exact duel rules: each player sets a secret (hidden entry), turns alternate, two histories visible (Yours / Opponent tabs). Then build Friends Online with a 6-character room code (letters + digits, uppercase), create/join room, waiting lobby, turn indicator, win/lose/draw screens, and "Opponent left" handling with Rematch vs Bot / Back to Home. Phase 2 uses Firebase Realtime Database with config placeholders only (`PASTE_YOUR_FIREBASE_KEY_HERE`) — the app must run fully in Phase 1 mode when the placeholders are empty. No chat, no leaderboard, no push notifications.

### Step 4 — History + profile / levels
History screen from `02-PAGES.md` §5: past games newest first, tap to expand per-guess red/green, filter All / Bot / Friends / Pass-and-Play, Clear history with confirm, empty state "No games yet — play your first game!". Profile / levels screen from `02-PAGES.md` §6: full Paladin card, XP bar, stats (games played, games won, win streak, best streak), nickname edit (max 12 characters).

### Step 5 — Polish + tests
Check every item in `GUESS_NUMBER_SPEC.md` §9. Test at 390px and desktop phone frame. Test: duplicate-digit guess rejected, secret never visible, history survives reload, only red/green are coloured, INCREASE LEVEL only at threshold, opponent disconnect handled, room code wrong / full handled. Fix what fails, then stop and show me the final checklist with pass/fail per item.

## Start

Show me your full plan now, step by step, and wait for my approval. Do not write any code yet.
