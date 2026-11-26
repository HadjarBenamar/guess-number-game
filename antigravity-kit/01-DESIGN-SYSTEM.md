# Design System — Guess The Number

Reference: `../design-refs/ref-1-broken-swords-paladin.jpg` — "BROKEN SWORDS", hand-drawn black line art on white, Paladin card, sparkles, bold outlines, minimal, cute. That image is the look. Do not drift from it.

## 1. Colours — only these, no others

| Token | Value | Use |
|---|---|---|
| `--ink` / black | `#111111` | Text, borders, buttons, icons, lines |
| `--paper` / white | `#FFFFFF` | Card backgrounds, app background |
| `--paper-soft` | `#FAFAF7` | Page background (very slightly warm white, still reads as white) |
| `--ink-soft` | `#555555` | Secondary text, labels, timestamps, "guesses left" |
| `--green` | `#16A34A` | **Guess feedback ONLY — right digit, right place** |
| `--red` | `#DC2626` | **Guess feedback ONLY — everything else** |

**Rules:**
- Red and green appear ONLY on guess digits (the digit itself and its ✓/✗ label). Nowhere else. Not on buttons, not on badges, not on the XP bar, not on links, not on the win/lose screen.
- The win screen is black-and-white with text ("You win!") — no green confetti, no green banner.
- The lose screen is black-and-white with text — no red banner.
- No yellow, no orange, no blue, no purple, no gradients, no soft pastel backgrounds.
- Disabled buttons: white background, 2px `#555555` border, `#555555` text. Never grey-filled and never coloured.

## 2. Typography

No webfont dependency — the app must work offline after first load. Use system fonts only.

- **Display / headings / big digits:** bold system sans, weight 800–900, tight letter-spacing.
  - Stack: `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
  - Use for: app title, screen titles, the 4 guess digits, level number, "INCREASE LEVEL" button text (uppercase, letter-spaced).
- **Body / labels:** same stack, weight 400–600.
  - Use for: instructions, history rows, timestamps, buttons, inputs.
- **Sizes (mobile, 390px):**
  - App title: 22px, 800, uppercase
  - Screen title: 20px, 800
  - Guess digits: 28px, 800, one digit per cell
  - Body: 15px, 400
  - Small labels / timestamps: 12px, 500, `#555555`
- Numbers are always tabular / monospace-spaced where they sit in a row, so digits do not jump when feedback appears. Use `font-variant-numeric: tabular-nums`.

## 3. Borders, radius, shadows — the line-art look

- **Borders:** 2px solid `#111111` on cards, buttons and inputs. 3px on the primary button and on the profile card frame.
- **Radius:** cards 20px, buttons pill (999px) for primary actions, inputs 14px, digit cells 12px, circular icon buttons 50% (like the three circles in the reference).
- **Shadows:** hard offset shadows only — `box-shadow: 4px 4px 0 #111111` on primary buttons and on the profile card. **No soft blur shadows, no drop-shadow blur.** Pressed state: shadow moves to `2px 2px 0`, button translates 2px down/right.
- **Dividers:** 1px solid `#111111` at 20% opacity, or a 2px dashed black line between history rows.
- **Sparkles:** the reference uses 4-point star sparkles (✦ shapes, drawn as SVG, not emoji). Use them sparingly: next to the profile title and on the win screen. Black only, never coloured. Drawn as inline SVG, never as an emoji character.

## 4. Buttons

- **Primary (Play, Guess, INCREASE LEVEL, Create Room):** black background `#111111`, white text, uppercase, pill radius, 2px black border, hard shadow `4px 4px 0 #111111` — wait, shadow on a black button must be visible: use a white card behind it or a 4px offset in `#111111` on a white background, which reads as a hard black drop. If the button sits on white, the shadow is the same black — keep the offset, it reads as a thick edge. Test it visually.
- **Secondary (Join, History, Cancel):** white background, 2px black border, black text, pill radius, hard shadow `3px 3px 0 #111111`.
- **Danger / destructive (Clear history):** white background, 2px black border, black text — **not red**. Red is feedback only.
- **Digit pad keys:** white, 2px black border, 14px radius, minimum 56px tall, 28px bold digit. Pressed: black background, white digit (momentary only).

## 5. Guess feedback — the only colour in the app

Each guessed digit is shown in a cell:

- **Green (correct):** digit in `#16A34A`, bold, cell border 2px `#16A34A`, small `✓` label under / beside the digit in the same green.
- **Red (wrong):** digit in `#DC2626`, bold, cell border 2px `#DC2626`, small `✗` label in the same red.
- The cell background stays white in both cases — colour the digit and the border only, never fill the cell.
- History rows use the same cells, smaller (22px digits).
- Never use colour alone: the ✓/✗ is mandatory on every feedback digit.

## 6. The Paladin card (profile)

Match the reference layout, top to bottom:

1. Small header row: grid icon (left, 2px black border, rounded square) — app name "BROKEN SWORDS" style title, centred — smiley / avatar circle (right, black fill, white face).
   - For this app the header reads: left = menu icon, centre = "GUESS THE NUMBER" + "lv. up ↑" small under it, right = avatar circle with nickname initial.
2. Avatar frame: large centred black line-art knight (drawn as inline SVG, thick strokes, no fill except black shirt as in the reference). Sparkles (black SVG ✦) at the corners.
3. Title: "Paladin" — 24px, 800. Under it: "lv. 4 (7421 exp)" — 14px, `#555555`. (Numbers are examples; the real level/XP come from the player's data.)
4. XP bar: track = white, 2px black border, 12px radius, height 12px. Fill = solid black `#111111` (never green, never a gradient). Left label under the bar: current level floor, e.g. "5000 exp". Right label: next threshold, e.g. "12000 exp".
5. **INCREASE LEVEL** button: black pill button, white uppercase text, small ✦ SVGs on both sides. Enabled only at the threshold; disabled = white background, `#555555` border and text, no shadow.
6. Three circular icon buttons below (like sword / potion / key in the reference): 64px circles, 2px black border, black line icons (SVG). In this app they are: **History** (clock/list icon), **Friends** (two-person icon), **Settings / Profile** (gear icon). Tapping each goes to that screen.

## 7. Layout

- Mobile-first, 390px primary. Content max-width 430px, centred. On desktop, the app sits in a centred phone frame with a 2px black border and 28px radius — it must never stretch full-width.
- Safe spacing: 16px page padding, 12px gaps between cards, 8px gaps inside rows.
- Bottom navigation (mobile): Home / Play / History / Profile — black icons on white, active tab = black filled circle behind the icon + bold label, inactive = outline icon + `#555555` label. No colours.

## 8. Banned — do not use, ever

- Gradients (any colour, any direction)
- Blue, purple, yellow, orange, pink, or any colour not in §1
- Yellow / orange feedback for "right digit, wrong place" — there is no such state
- Emojis as UI icons or decoration (use SVG line icons only)
- Stock photos, photos of people, AI-generated character art — the knight is inline SVG line art only
- Soft blurred shadows, glassmorphism, neumorphism
- Default Tailwind grey backgrounds (`bg-gray-100` etc.) — use only the tokens in §1
- Red or green on any button, badge, bar or banner that is not a guess digit
