# Pages — Guess The Number

All screens are mobile-first (390px), black-and-white line art, red/green only on guess digits. See `01-DESIGN-SYSTEM.md` for tokens. See `GUESS_NUMBER_SPEC.md` for rules.

## 1. Home — mode select + profile card

**Layout, top to bottom:**
- Header row: menu icon (left) — "GUESS THE NUMBER" centred, "lv. up ↑" small beneath it — avatar circle (right, nickname initial).
- Profile card (Paladin card, see design system §6): knight SVG, title (e.g. Paladin), "lv. 4 (7421 exp)", XP bar (5000 exp → 12000 exp), INCREASE LEVEL button, three circular buttons (History / Friends / Profile).
- Mode select — three large cards, one tap each:
  - **Vs Bot** — "Play against the bot. 10 guesses." — icon: robot / single-player SVG.
  - **Friends Online** — "Duel a friend with a room code." — icon: two-person SVG.
  - **Pass-and-Play** — "Two players, one phone." — icon: phone-swap SVG.
- Big black **PLAY** button under the selected mode card. Tapping Play starts that mode. If no mode is selected, Play is disabled.
- Small stats row under Play: "Games: 12 · Won: 7 · Streak: 3" (real data from localStorage, never fake numbers).

**States:**
- First ever visit (no nickname yet): show a one-line nickname field ("Your nickname", max 12 chars, default "Player") above the mode cards. Save on first Play tap.
- INCREASE LEVEL disabled unless XP threshold reached (see spec §5).

**On tap:**
- Mode card → selected state (3px black border + hard shadow, others 2px).
- PLAY → goes to the mode's first screen (§2 for Bot, §3 for Friends, §4 for Pass-and-Play).
- Circular History button → §5. Friends → §3. Profile → §6.

## 2. Bot game

**Layout, top to bottom:**
- Top bar: back arrow (left) — "VS BOT" centred — guesses left, e.g. "7 / 10 left" (right, `#555555`).
- Secret status line: "Bot picked a secret. 4 different digits." — never the secret itself.
- **Current guess row:** 4 large digit cells (28px bold). Empty cells are white with a 2px black dashed border. Filled cells are black text on white, 2px solid border.
- **Digit pad:** 0–9 in a 3×4 grid (1-9, then ⌫, 0, ✓/Guess). Keys min 56px tall. Tapping a digit fills the next empty cell. Tapping ⌫ clears the last filled cell. A digit already used in the current guess cannot be tapped again — show it greyed-out with a line through it, and tapping it does nothing (this prevents duplicate-digit guesses at the input, plus the server-side check in the spec).
- **GUESS button:** black pill, full width. Disabled (white, `#555555` border) until 4 digits are entered.
- **Feedback + history:** below the pad, newest first. Each row: guess number ("#3"), the 4 digits in feedback cells (green `#16A34A` + ✓, or red `#DC2626` + ✗), and a small label under the row ("2 green" — text only, no coloured badge).
- **Guesses-left indicator:** text + a row of 10 small dots (filled black = used, outline = left). Dots are black/white only.

**States:**
- Duplicate-digit guess (if it ever gets past the pad): error line under the pad, "Digits must all be different", guess not counted, input stays.
- Win: full-screen black-and-white card — "YOU WIN!" + the secret revealed now (only after the win) + guesses used + XP earned (+100 XP) + buttons "Rematch" (black) and "Home" (white).
- Lose (10 guesses, no win): card — "BOT WINS" + the secret revealed + XP earned (+20 XP) + "Rematch" / "Home".
- Reload mid-game: resume from localStorage; if the saved game is corrupt, show "Resume" / "New game" — never silently lose it.
- Empty history: "No guesses yet — your first guess goes here."

**On tap:**
- Digit → fills cell. ⌫ → clears last. GUESS → submits, shows feedback, clears the input row, decrements guesses left, appends to history.

## 3. Create / Join Room (Friends Online)

**Layout:**
- Two tabs at the top: **Create Room** | **Join Room**.
- **Create:** big black "CREATE ROOM" button → generates a 6-character code (letters + digits, uppercase, e.g. `K7Q2XA`) and shows it huge (32px bold, letter-spaced) in a bordered card, with "Copy code" and "Share link" buttons (copy to clipboard + native share). Below: "Waiting for your friend…" with a pulsing black dot (no colour). Cancel button.
- **Join:** input field for the 6-character code (uppercase, auto-formatted), big black "JOIN ROOM" button. Below: "Enter the code your friend sent you."
- **Waiting lobby:** once both players are in, show both nicknames, "You" and "Opponent", with a "Ready" check each. Then a black "SET YOUR SECRET" button.

**States:**
- Wrong code: "Room not found — check the code and try again." Stay on Join, do not crash.
- Room full: "Room is full." Stay on Join.
- Opponent leaves in the lobby: "Opponent left" + "Back to Home".
- Code input: only A–Z and 0–9 allowed, auto-uppercase, max 6 characters.

**On tap:**
- CREATE ROOM → code shown, lobby opens.
- Copy code → clipboard, button text changes to "Copied!" for 2 seconds.
- JOIN ROOM → lobby if the code is valid, error if not.
- SET YOUR SECRET → §4, secret-entry step.

## 4. Online Duel + Pass-and-Play (same duel screen, two entry paths)

**Secret-entry step (first, before any guessing):**
- Title: "Set your secret number".
- 4 digit cells + the same digit pad as §2. Digits must all be different; the pad greys out used digits.
- Text: "Only you see this. Your opponent never sees it." + a "Hide" eye toggle that masks the cells (••••) while typing.
- Black "CONFIRM SECRET" button, disabled until 4 different digits. After both players confirm, the duel starts.

**Duel layout, top to bottom:**
- Top bar: back (disabled mid-game, with a confirm if tapped) — "DUEL" centred — turn pill: "YOUR TURN" (black fill, white text) or "OPPONENT'S TURN" (white, black border, `#555555` text).
- Score / progress row: "You: 3 green so far" / "Opponent: 2 green so far" — text only.
- **Your guess input:** same 4 cells + digit pad + GUESS button as §2, enabled only on your turn. On the opponent's turn the pad is disabled with the text "Waiting for your opponent…".
- **Histories — the core of this screen:** two tabs, always visible at the top of the history area, one tap to switch, with counts:
  - **Yours (n)** — your guesses against the opponent's secret.
  - **Opponent (n)** — the opponent's guesses against your secret.
  - Each tab shows the same row format as §2: guess number, 4 feedback digits (green/red + ✓/✗), timestamp.
  - Optional: a split view on wider screens (two columns side by side). On 390px, tabs are the default — never hide one history behind a menu.
- **Guesses left:** "You: 6 left · Opponent: 7 left" as text.

**States:**
- Win: "YOU WIN!" card, 4 greens shown, XP +100, buttons "Rematch" / "Home". The opponent's secret is revealed only if the opponent taps "Reveal" — otherwise it stays hidden.
- Lose: "OPPONENT WINS" card, XP +20, "Rematch" / "Home".
- Draw (both reach 10, no win): "DRAW" card, XP +50, "Rematch" / "Home".
- Opponent disconnects: banner "Opponent left" + buttons "Rematch vs Bot" (black) and "Back to Home" (white). The game stops; the app does not freeze.
- Opponent forfeits: treat as a win for you, message "Opponent left — you win".

**Pass-and-Play differences (same screen, no network):**
- Before each player's turn, show a "Pass the phone to [nickname]" interstitial card with a black "I'm ready" button, so the other player cannot see the secret or the history.
- Secrets are entered hidden, one player at a time.
- Everything else (turns, two histories, win/lose/draw) is identical to the online duel.

## 5. History

**Layout:**
- Title "HISTORY" + filter chips: All / Bot / Friends / Pass-and-Play (selected chip = black fill, white text; others = white, black border).
- List of past games, newest first. Each row: mode icon + opponent/bot label + date + result text ("Won in 6 guesses", "Lost", "Draw") + XP earned. No colours on the result text.
- Tap a row → expands in place to show every guess of that game, each with its 4 feedback digits (green/red + ✓/✗) and guess number.
- "Clear history" button at the bottom (white, black border) → confirm dialog ("Clear all history? This cannot be undone.") → Cancel / Clear.

**States:**
- Empty: "No games yet — play your first game!" + black PLAY button.
- Filter with no games: "No Bot games yet." + PLAY button for that mode.

## 6. Profile / Levels

**Layout — the full Paladin card, same as Home §1 but larger:**
- Knight SVG, title (e.g. Paladin), "lv. 4 (7421 exp)", XP bar (floor → next threshold), INCREASE LEVEL button.
- Nickname row: current nickname + "Edit" → inline input, max 12 characters, Save / Cancel.
- Stats grid (2×2, bordered cards): Games played / Games won / Current streak / Best streak. Numbers in bold, labels in `#555555`.
- Level list: all levels with thresholds (Lv1 Squire 0, Lv2 Knight 1000, Lv3 Guardian 3000, Lv4 Paladin 5000, Lv5 Champion 12000, Lv6 Legend 25000). Current level highlighted with a 3px border + hard shadow; reached levels have a ✓; locked levels are `#555555` text.
- "Reset progress" at the very bottom (white, black border) → confirm dialog. This clears XP/level only, not game history.

**States:**
- INCREASE LEVEL enabled only at the threshold. Tapping it: title changes, bar resets to the new range, a black-and-white "LEVEL UP!" card appears once.
- Nickname empty on save: revert to previous nickname, show "Nickname cannot be empty."
