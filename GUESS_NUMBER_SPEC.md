# Guess The Number — Spec

**App name (working title):** Guess The Number
**Owner:** Hadjar Benamar
**Date:** 2026-11-26
**Companion kit:** `antigravity-kit/` in this folder — build with Antigravity, do not build by hand from this spec alone.

---

## 0. One-line summary

A mobile-first 4-digit guessing game (Bulls & Cows style). Play against a bot, or duel a friend online with a room code. The whole app is black-and-white line art, and **the only colours in the entire UI are red and green, used only for guess feedback**.

---

## 1. The interpretation to confirm — read this first, Hadjar

You said: *"the red and green only show, you can see the history of your guesses and those of your opponent!"*

This spec encodes that as follows. **Correct me if I got it wrong:**

1. **Black-and-white everywhere else.** Every screen, button, card, icon and background is black line art on white / paper, like your reference image (`design-refs/ref-1-broken-swords-paladin.jpg` — "BROKEN SWORDS", Paladin card). No blue, no yellow, no purple, no gradients.
2. **Red and green appear ONLY as guess feedback.** Nowhere else in the UI — not on buttons, not on badges, not on the level bar, not on links.
3. **Feedback per digit, no yellow:**
   - **GREEN = right digit in the right place.**
   - **RED = everything else** — wrong digit, OR right digit in the wrong place.
   - There is no yellow / orange / "right digit, wrong place" state. This makes the game harder and simpler than the version we played (where yellow existed). One look tells you: green = locked in, red = not this place (and maybe not this digit at all).
   - Because colour is never the only signal, every digit also carries a text label: green digit = `✓`, red digit = `✗`. This is an accessibility requirement, not decoration.
4. **History is always visible.** Every guess is stored and shown with its per-digit red/green. In a duel you can see **your guesses AND your opponent's guesses** — two columns / two tabs (Yours / Opponent), toggleable, never hidden behind a paywall or a second screen you have to hunt for.

If any of points 1–4 is wrong, tell me and I will fix the spec before Antigravity builds anything.

---

## 2. Game rules (locked)

| Rule | Value |
|---|---|
| Secret length | 4 digits |
| Digits allowed | 0–9, 0 allowed in any position (0123 is a valid secret and a valid guess) |
| Duplicate digits in secret | **Not allowed** — all 4 digits must be different |
| Duplicate digits in a guess | **Rejected** — show "Digits must all be different" and do not count the guess |
| Empty / incomplete guess | **Rejected** — the Guess button stays disabled until 4 digits are entered |
| Max guesses per player per game | 10. After 10 guesses with no win, the game is a draw |
| Win condition | First player to get **4 greens** (all 4 digits right, in the right places) wins immediately |
| Feedback timing | After every submitted guess, immediately, per digit (green/red + ✓/✗) |
| Hints | **None in v1.** No hints after 5 wrong guesses, no AI hints, no "hot/cold" |
| Rematch | After win / lose / draw, offer "Rematch" (same mode) and "New game" (back to mode select) |

### Worked example

Secret: `2719`
- Guess `0123` → all 4 digits red (`✗ ✗ ✗ ✗`). 0, 1, 2, 3 are not in the secret in those places — and since there is no yellow, you learn only that none of those positions is right.
- Guess `2418` → `2` is green (`✓`), `4`, `1`, `8` are red. You know 2 is locked in position 1.
- Guess `2719` → all green (`✓ ✓ ✓ ✓`). Win.

### French terms (use these in the UI where the user asked for French, otherwise English)

- Guess = Devinette / Essai
- Guesses left = Essais restants
- Your guesses = Tes essais
- Opponent's guesses = Essais de l'adversaire
- You win = Tu as gagné
- Draw = Égalité

The UI language for v1 is **English** (nickname and mode names in English). French labels may be added as a second-language toggle in a later phase — do not build it in v1.

---

## 3. Modes

### Mode A — Vs Bot (Phase 1, build first)

- The bot picks a secret 4-digit number (all digits different) at game start. The secret is **never shown** in the UI, in logs, or in localStorage in plain sight — store it only in memory for the game session, or obfuscated if persistence is needed.
- You guess. After each guess you get red/green per digit.
- You have 10 guesses. Win = 4 greens within 10. Lose = 10 guesses used, no win. No draw in Bot mode (you either win or lose).
- History: your guesses only, newest at the top, each row shows guess number, the 4 digits with their red/green + ✓/✗, and guesses remaining after that guess.
- Difficulty in v1: one bot only, random secret. No easy/hard bot in v1.

### Mode B — Friends Online, Duel (Phase 2, after Phase 1 works)

- Each player **sets their own secret** first (4 digits, all different, private — never shown to the opponent, not even after the game ends unless the player chooses "Reveal").
- Then players take turns guessing the other player's secret. Turn indicator is always visible: "Your turn" / "Opponent's turn".
- First to 4 greens wins. If both reach 10 guesses with no win, draw.
- **Room code:** 6 characters, letters + digits (e.g. `K7Q2XA`), uppercase. One player creates a room and gets a code + a shareable link. The other player joins with the code. No login, no account — nickname only.
- **Histories:** two histories, always reachable in one tap — tabs or side-by-side columns:
  - **Yours** — your guesses against the opponent's secret.
  - **Opponent** — the opponent's guesses against your secret.
  - Each row: guess number, 4 digits with red/green + ✓/✗, timestamp, whose turn it was.
- **Opponent disconnects:** show "Opponent left" in the duel screen, stop the timer/turn, offer "Rematch vs Bot" and "Back to Home". Do not freeze the app.
- **Opponent leaves mid-turn / forfeits:** treat as a win for the remaining player, with the message "Opponent left — you win".

### Phase split (this is in the build order for a reason)

- **Phase 1 — local-first, build this fully first:** Vs Bot + **Pass-and-Play on the same phone** (two players, one phone, pass it back and forth, secrets entered hidden). Pass-and-Play is the offline stand-in for the duel while the online part is not ready. It uses the exact same duel rules and the exact same two-history view.
- **Phase 2 — online:** Friends Online duel via **Firebase Realtime Database** (simple, no server code to write). Antigravity must implement Phase 1 fully first, then Phase 2 with **Firebase config placeholders only**. Hadjar fills the real Firebase keys herself in the Firebase console / in the app's config file — **never put real keys in chat, in git, or in the spec**. The placeholders must be clearly marked `PASTE_YOUR_FIREBASE_KEY_HERE` and the app must run fully in Phase 1 mode when they are empty.

---

## 4. History

- Every guess is stored: game id, mode (Bot / Pass-and-Play / Online), who guessed (you / opponent / bot game = you), guess number (1–10), the 4 digits, per-digit result (green/red), timestamp, result of the game.
- History **persists in localStorage** and survives a reload. A "Clear history" button exists in History, with a confirm step.
- **History screen:** list of past games, newest first. Tap a game to expand it and see every guess with its red/green. Filter by mode: All / Bot / Friends / Pass-and-Play.
- **Empty state:** "No games yet — play your first game!" with a Play button. No fake demo games.
- In a live duel, history updates in real time as the opponent guesses — do not require a refresh.

---

## 5. Levels / XP — inspired by the reference

The reference card shows: **Paladin, lv. 4 (7421 exp), bar 5000 exp → 12000 exp, INCREASE LEVEL button.**

- **XP awards (keep it simple, no per-digit XP in v1):**
  - Win = **100 XP**
  - Draw = **50 XP**
  - Loss = **20 XP**
  - Playing a game at all counts — there is no zero-XP game.
- **Level thresholds:**
  - Lv 1 — Squire — 0 XP
  - Lv 2 — Knight — 1,000 XP
  - Lv 3 — Guardian — 3,000 XP
  - Lv 4 — **Paladin** — 5,000 XP
  - Lv 5 — Champion — 12,000 XP
  - Lv 6 — Legend — 25,000 XP
- **Profile card (like the reference):** avatar frame with a black line-art knight, title (e.g. Paladin), level, XP number, XP bar with the current level's floor on the left and the next level's threshold on the right (exactly like "5000 exp" left, "12000 exp" right), and a black **INCREASE LEVEL** button.
- **INCREASE LEVEL button:** enabled **only** when XP has reached the next threshold. Tapping it levels you up (title changes, bar resets to the new range). Disabled state = greyed-out black outline, no colour.
- **Stats on the profile:** games played, games won, win streak (current), best streak. No global leaderboard in v1.

---

## 6. Tech

- **PWA, React + Vite + Tailwind.** Mobile-first, 390px is the primary width. On desktop, show the app centred in a phone frame (max-width ~430px), not stretched full-width.
- **localStorage first.** All history, nickname, XP and level persist locally. No backend in Phase 1. Firebase Realtime Database optional in Phase 2 (see §3).
- **No login in v1.** Nickname only, stored locally, editable in Profile. Default nickname: "Player". No email, no password, no account creation.
- **No webfont dependency that breaks offline.** Use system fonts that render well (see `antigravity-kit/01-DESIGN-SYSTEM.md`). The app must work offline after first load (PWA shell).
- **Accessibility:** big digit pad (minimum 56px keys), high contrast black on white, red/green always paired with ✓/✗ text, buttons with visible focus states, no information carried by colour alone.

---

## 7. Edge cases (must be handled, not ignored)

| Case | Behaviour |
|---|---|
| Guess with duplicate digits | Reject, message "Digits must all be different", guess not counted, input stays |
| Guess with fewer than 4 digits | Guess button disabled |
| Secret with duplicate digits (duel set-up) | Reject, same message, ask to re-enter |
| Guessing after game over | Input pad disabled, Guess button disabled |
| Opponent disconnects (online) | "Opponent left" banner, offer Rematch vs Bot / Back to Home |
| Room code wrong / room full | "Room not found" / "Room is full", stay on Join screen, do not crash |
| Page reload mid-game (Bot) | Resume the game from localStorage if possible, otherwise offer "Resume" / "New game" — never silently lose the game |
| Very long nickname | Cap at 12 characters |
| Same room code twice | Room codes are generated unique; if a collision happens, regenerate |

---

## 8. OUT of v1 (do not build these)

- In-game chat
- Real money, bets, or paid rooms
- Global leaderboards / public ranking
- Push notifications
- AI hints / "smart" suggestions
- Voice, video, or friend lists
- Multiple languages (English only in v1)

---

## 9. Acceptance — the game is done when all of these are true

1. Bot mode: 10 guesses, red/green per digit, win at 4 greens, lose at 10, history saves and reloads.
2. Pass-and-Play duel works on one phone with two histories (Yours / Opponent).
3. Online duel works with a 6-character room code; both histories visible; disconnect handled.
4. The only colours anywhere are green `#16A34A` and red `#DC2626`, and only on guess feedback. Everything else is black / white / paper.
5. Profile card matches the reference: title, level, XP, bar with floor → next threshold, INCREASE LEVEL only when the threshold is reached.
6. No duplicate-digit guess is ever accepted. No secret is ever shown in the UI or logs.
7. App works at 390px and in a centred phone frame on desktop, offline after first load.
