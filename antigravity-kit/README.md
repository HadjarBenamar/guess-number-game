# Guess The Number — Antigravity Kit

How to build the app with Antigravity, step by step. You do not need to know how to code — follow the clicks in order.

## What is in this kit

| File | What it is |
|---|---|
| `../GUESS_NUMBER_SPEC.md` | The full spec — rules, modes, levels, edge cases. Read it once before you start. |
| `00-MASTER-PROMPT.md` | **The one prompt you paste into Antigravity first.** Start here. |
| `01-DESIGN-SYSTEM.md` | The only colours, fonts, borders and card styles allowed. Black-and-white + red/green feedback only. |
| `02-PAGES.md` | Every screen, what is on it, what happens when you tap things. |
| `03-AGENTS.md` | The roles Antigravity should use (design, frontend, game logic, QA) and what each must never do. |
| `../design-refs/ref-1-broken-swords-paladin.jpg` | Your reference image — BROKEN SWORDS Paladin card. This is the design direction. |

## Step-by-step — click by click

### Step 1 — Open Antigravity and start a new project

1. Open Antigravity.
2. Create a new project / new workspace. Name it `guess-number-game`.
3. Choose the React + Vite + Tailwind template if Antigravity offers one. If it asks, pick TypeScript.
4. Make sure the project folder is empty before you paste anything.

### Step 2 — Give Antigravity the files

1. Copy this whole `guess-number-game` folder into your project folder, or upload the files:
   - `GUESS_NUMBER_SPEC.md`
   - `antigravity-kit/00-MASTER-PROMPT.md`
   - `antigravity-kit/01-DESIGN-SYSTEM.md`
   - `antigravity-kit/02-PAGES.md`
   - `antigravity-kit/03-AGENTS.md`
   - `design-refs/ref-1-broken-swords-paladin.jpg`
2. In Antigravity, tell it the files are in the project folder (the master prompt already says where to read them from).

### Step 3 — Paste the master prompt

1. Open `00-MASTER-PROMPT.md`.
2. Copy the **whole** file.
3. Paste it into the Antigravity agent chat.
4. Send it.

### Step 4 — Wait for the plan, approve it

1. Antigravity must show you its **full plan first** and wait. Do not let it start coding before you have seen the plan.
2. Read the plan. Check: does it list Step 0, 1, 2, 3, 4, 5 in order? Does it say Phase 1 (Bot + Pass-and-Play) before Phase 2 (online)?
3. If the plan is wrong, tell it what to fix and ask for the plan again.
4. If the plan is right, reply: "Approved, start Step 0."

### Step 5 — One step at a time

1. Antigravity builds **one step, then stops** and shows you what changed.
2. Read the diff / changed files list. If you do not understand a change, ask: "Explain this like I'm five."
3. Test that step in the preview before you approve the next one.
4. Only then say: "Next step."
5. **One fresh session per step.** When a step is done, start a new Antigravity session for the next step (the `+` next to the agent) and paste a short message like: "Continue the Guess The Number app, Step 2, from the plan. Read GUESS_NUMBER_SPEC.md and antigravity-kit/02-PAGES.md first."

### Step 6 — Rules that save your credits

- **No screenshot-verification loops.** When you ask for an edit, tell Antigravity: "Apply the code change directly, skip screenshot verification."
- **Small steps only.** Never ask for two steps in one message.
- **Never resend a message while it is working.** If it looks stuck, wait. Do not press send again, do not press Ctrl+C mid-run.
- **If Antigravity says it needs a key or a secret:** stop. Do not paste any key in the chat. Firebase keys go in the Firebase console / config file only — you paste them there yourself, never in chat.

### Step 7 — Test before you call it done

Use the checklist in `GUESS_NUMBER_SPEC.md` §9. In short:

1. Bot game: guess, see red/green, win at 4 greens, lose at 10.
2. Try a guess with duplicate digits — it must be rejected.
3. Reload the page — your history must still be there.
4. Check the colours: the only red and green on screen are on guess digits. Everything else is black and white.
5. Profile card: level, XP, bar, INCREASE LEVEL button only works at the threshold.

### If something goes wrong

- **"It looks different from the reference":** point Antigravity to `01-DESIGN-SYSTEM.md` and `design-refs/ref-1-broken-swords-paladin.jpg` and say which screen is wrong.
- **"The secret is showing somewhere":** that is a bug, not a feature. Tell Antigravity: "The secret must never appear in the UI or logs — fix it, see 03-AGENTS.md, game-logic role."
- **"It wants me to pay / add a backend":** Phase 1 needs no backend and no payment. Say: "Phase 1 only, localStorage first, no backend yet."
- **You are stuck on a step for more than 30 minutes:** stop, take a screenshot of the error, and ask Ruby. Do not keep pasting the same message.

## The one-line version

Paste `00-MASTER-PROMPT.md` → approve the plan → one step at a time → test each step → Phase 1 first, online second.
