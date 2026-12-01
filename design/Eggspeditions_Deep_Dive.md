# Eggspeditions Deep Dive — Content, Research, UI & First-Pass Balancing

> **Status:** Planning draft. Companion to `design/eggspeditionsDesign.md` and `design/Eggspeditions_3.0_Design.md`.
>
> **Scope:** Content and UI planning only. No code changes are proposed. Every number below is a *first-pass value to test*, not a final balance.

---

## 1. Source Review

### 1.1 What the two existing design documents establish

| Document | What it gives us | What it leaves open |
|---|---|---|
| `eggspeditionsDesign.md` (38 lines) | The six planets and their themes; a one-line gimmick per planet; the 3-tier regular structure, tiered rewards, Soul-Egg discovery cost, and the Tier-1 "foothold" idea; section stubs for Harvester challenges. | No mechanic detail, no numbers, no research, no concrete UI. Harvester sections are empty headers. |
| `Eggspeditions_3.0_Design.md` (609 lines) | Full high-level structure: meta/session/economy/UI layers, the **planet-only header replaces the global header** rule, Regular + Harvester wireframes for all six planets, T1–T6 progression language, and cross-cutting feedback requirements. | Its wireframes are intentionally generic (`####`, `[View/Adjust]`, "Vent Method A/B") and implementation-agnostic. Nothing maps them to the real `Chip` / `flexRow` / `bordered` grammar, and there is no specific research content or numeric tuning. |

The two documents agree on the skeleton: **6 planets, 3 regular tiers + 3 harvester tiers, Soul-Egg discovery, a per-planet gimmick, an energy/time/peace/darkness/lava/light identity, and a shared UI grammar.** This document keeps that skeleton and deepens it.

### 1.2 What this document adds

1. **Wireframes in the real component grammar** — every planet's wireframe is written using the same building blocks already present in `PlanetHeader.svelte` and `Arcturus.svelte` (Chip rows, bordered mechanic cards, steppers, status lines), so they can be built without re-interpreting abstract boxes.
2. **Planet-specific research** — 3–4 researched upgrades per planet, each aimed at that planet's actual bottleneck, using the existing research-entry fields.
3. **First-pass balancing tables** — goals, production rates, cost scaling, gimmick parameters, pressure/failure states, and rewards per planet, with concrete starter numbers.
4. **A cross-planet tuning framework and test order** — so balance passes are consistent rather than ad hoc.

**Design decisions applied in this revision**

- **No Alerts footer.** Risk/tip copy belongs in a future help menu, not in the session UI — it reads as hand-holding. No wireframe below has an Alerts strip.
- **No redundant Chips.** Anything already in the header (eggs, money, chickens) is not repeated as a Chip in the body; the header is the single source of truth. The Arcturus "Reserve" Chip was removed for this reason.
- **One goal currency.** Goals stay denominated in money on every planet. A wattage-based Arcturus goal was considered and rejected so no second goal attribute is introduced.

### 1.3 Implementation ground truth reviewed

| File | Relevant finding |
|---|---|
| `src/lib/components/Planet-UIs/Arcturus.svelte` | The in-progress reference implementation. Establishes the visual grammar: a top `flexRow` of `Chip`s, a `flexCol` "Generators" section with `bordered` cards in a `flexRow`, and a bottom `flexRow` of output/cash-flow `Chip`s. |
| `src/lib/components/Planet-UIs/PlanetHeader.svelte` | The planet-only header bar: planet `Chip`, challenge level/goal group, key-value group (Eggs / $ / Chickens), and a gated harvester group. Uses `flexRow` + color-coded backgrounds. |
| `src/lib/components/Planet-UIs/{Ravnar,Xylok,Triton,Hereth,Malak}.svelte` | Placeholders only (`"<Planet> Moment"`). All six wireframes below are new content for these. |
| `src/lib/scripts/EggspeditionsManager.js` | `planets[]` schema: `bonusName` per planet; Arcturus `extraData` with generator output rates `[1, 1e3, 1e6]` watts, `generatorCostScale = 1`, `wattToMoneyValue = 1`; **three existing Arcturus researches** (High Voltage lines ×3/×5/×10); discovery cost `1000 × 10^planetsUnlocked`. |
| `src/lib/scripts/ResearchManager.js` | Research entry fields: `title`, `description`, `tier`, `baseCost`, `costScale`, `maxLevels`; common research is money-priced with ×1.15 scaling. |
| `src/routes/Research.svelte` | Explicit placeholder: "Planetary Research Rendered under Common Research" when a planet is active — the intended home for the research lists below. |
| `src/lib/scripts/DataManager.svelte.js` | `eggspeditions.planetResearch` (sized on journey), `eggspeditions.generatorLevels`, `progression.unlockedPlanet`, `indexValues.currentPlanet`. |
| `src/lib/scripts/AscensionManager.js` | `harvesterResources` gives each planet's harvester material: Unstable Particles, Singularity Cores, Crystalline Dust, Eclipsed Fluid, Radioisotope Amalgam, Hardlight. |
| `src/lib/scripts/EggManager.js`, `Prestige.svelte.js` | Egg base values 0.25 → 1e14 (Enlightenment 1e-7); Soul-Egg gain = `floor(sqrt(sqrt(money)))`. Useful sanity checks for the reward and discovery math. |

---

## 2. Ground Truth: Arcturus as Implemented (the jumping-off point)

This is the current rendered structure of `Arcturus.svelte` plus `PlanetHeader.svelte`, written in wireframe form. It is the template every planet below reuses.

```text
PLANET-ONLY HEADER — PlanetHeader.svelte (headerRow; replaces global Header.svelte)
+--------------------------------------------------------------------------------------+
| [Chip img=planet1.png: Arcturus]  [Challenge Level: 1]  [Challenge Goal: Something]   |
| [Eggs: 0.000]  [$ 0.000]  [Chickens: 0.000]                                            |
| [Harvester Construction Phase 1 | Progress: 0%]   <-- harvesterInfo group (gated)     |
+--------------------------------------------------------------------------------------+

SESSION BODY — Arcturus.svelte (flexCol)
<h1>Arcturus Moment</h1>
+--------------------------------------------------------------------------------------+
| flexRow: [Chip: Dark Energy • blue]   [Chip: Production Rate: +1.00/s • green]        |
+--------------------------------------------------------------------------------------+
| flexCol > "Generators" (h4) > flexRow of bordered cards                              |
| +-------------------------------+ +----------------+ +----------------+              |
| | Generator 1 (bordered)       | | Generator 2    | | Generator 3    |              |
| | Power Output: 1.00 kW/s      | | (placeholder)  | | (placeholder)  |              |
| | Burn Rate: 1.00 => 2.00      | |                | |                |              |
| |   Eggs/s                     | |                | |                |              |
| | Upgrade Cost: $1.00          | |                | |                |              |
| | Maintenance Cost: $1.00/s    | |                | |                |              |
| | [Upgrade Generator: $1.00e3] | |                | |                |              |
| +-------------------------------+ +----------------+ +----------------+              |
+--------------------------------------------------------------------------------------+
| flexRow: [Chip: Output: 1.00 MW/s • yellow]  [Chip: Cash Flow: 1.00e3/s • green]     |
+--------------------------------------------------------------------------------------+
```

**What already works and should be carried forward**

- Chips give clean, compact key values without dense tables.
- Each mechanic unit is a self-contained `bordered` card with its own numbers and its own action button — this is the right unit of UI for *every* planet (generator, vent array, hatchery, light source, market desk, orb).
- The bottom Chip row is a good place for "what this produces" readouts (`Output`, `Cash Flow`).
- The header already separates identity / challenge / resources / harvester into color-coded groups.

**Gaps to close (planning, not code)**

- No goal/progress bar lives in the body; the header only says `Challenge Goal: Something`. The design docs call for a Goal/Progress panel — add a strip under the header.
- `generatorBaseCost`, `generatorBaseMaintenanceRate`, and `generatorBaseBurnRate` arrays are empty, so only Generator 1 can render; Generators 2–3 are literal placeholders.
- `generatorCostScale = 1` means upgrades never get more expensive.
- No fuel-reserve / status row, and no harvester construction module in the body despite the header stub. Fuel reserve is already the header's egg count — do not re-add it as a Chip.
- No research panel, though both `Research.svelte` and `planets[0].research` already reserve space for it.

---

## 3. Shared UI Grammar (the reusable template)

Every wireframe in Section 4 uses this grammar. Keeping it identical across planets is what lets players transfer knowledge while the central mechanic changes (design doc 2, §3.2 and §5.2).

**Header bar (identical for all planets, `PlanetHeader.svelte`)**
- Group A — Planet identity: `Chip` with planet image + name.
- Group B — Challenge context: `Challenge Level: T#` + `Challenge Goal: <short text>`.
- Group C — Key values: `Eggs`, `$`, `Chickens`, plus the planet's signature meter (Power / Flux / Serenity / Balance / Market Health / Influence).
- Group D — Harvester (only in Harvester mode): phase + build progress %.
- No Promote / Prestige / Ascend actions, per design doc 2 §5.1.

**Session body (three fixed regions)**
1. **Goal / Progress strip** — one line + one bar; Regular tier objective or Harvester funding objective.
2. **Resource Chip row** — signature meter, stored inventory, local currency, and other **derived/local values only**. Anything already in the header (eggs, money, chickens) is not repeated as a Chip.
3. **Mechanic cards** — one `bordered` card per unit (generator, vent, hatchery, balance lever, market desk, orb), arranged in a `flexRow`, each with `Status:`, a `[ - ][##][ + ]` stepper, and a primary action button.

Harvester mode inserts a **Contribution + Milestones** card pair after region 3 (eggs / chickens / money steppers and a 4-milestone checklist). This is the only structural difference between Regular and Harvester wireframes; the mechanic cards stay active in both.

**No Alerts strip.** Risk and tip text is deferred to a future help menu; the session UI shows states and numbers only. Do not add a footer that explains the mechanic back to the player.

**Color semantics** (from `src/lib/styles/_variables.scss`, reused by `Chip` colors):

| Color | Meaning throughout Eggspeditions |
|---|---|
| blue | Planet / egg identity, resource counts, neutral info |
| green | Money, positive income, "online / safe" states |
| yellow | Output / power / production rates |
| orange | Harvester construction, warnings, caution states |
| red | Danger, devaluation, lockup, locked/unaffordable |
| gray | Placeholder / locked / not-yet-unlocked |

**Canonical skeleton**

```text
+--------------------------------------------------------------------------------------+
| HEADER: [Chip: planet] [Level/Goal] [Eggs | $ | Chickens | signature meter] [Harvester]|
+--------------------------------------------------------------------------------------+
| GOAL: Tier objective -------------------------------------- [======>-----] 62%         |
+--------------------------------------------------------------------------------------+
| RESOURCES: [Chip local/derived • blue] [Chip signature meter • yellow]                |
+--------------------------------------------------------------------------------------+
| MECHANICS (flexRow of bordered cards):                                               |
| +--------------------------+ +--------------------------+ +--------------------------+ |
| | Unit 1: Status / numbers | | Unit 2: Status / numbers | | Unit 3: Status / numbers | |
| | [ - ][##][ + ] [Action]  | | [ - ][##][ + ] [Action]  | | [ - ][##][ + ] [Action]  | |
| +--------------------------+ +--------------------------+ +--------------------------+ |
+--------------------------------------------------------------------------------------+
```

---

## 4. Per-Planet Deep Dives

Each planet section contains: a deepened mechanic description, a **Regular-mode wireframe in the shared grammar**, a compact Harvester-mode delta, **three or four planet-specific researches**, and a **first-pass balancing table**. No wireframe includes an Alerts strip (see §3).

---

### 4.1 Arcturus — Energy

#### Mechanic, deepened

Dark Energy Eggs are an *input*, never a direct sale. Chickens lay Dark Energy Eggs; eggs are burned in generators; generators produce Watts; Watts are converted to money at `wattToMoneyValue` (base 1 W → $1/s, researchable to ×3 / ×5 / ×10 — these three researches already exist in `planets[0].research`).

Three generator tiers mirror the existing `generatorBaseOutputRate` of `[1, 1e3, 1e6]` Watts:

- **Gen 1 · Kindling** — 1 egg/s burned → 1 W/s; cheap, low maintenance.
- **Gen 2 · Reactor** — 10 eggs/s → 1e3 W/s; unlocks at a cumulative-output milestone.
- **Gen 3 · Fusion Core** — 100 eggs/s → 1e6 W/s; Tier-2 unlock.

Higher tiers are dramatically more *efficient* (1 / 100 / 10,000 Watts per egg) but carry steep maintenance ($/s). A generator goes **Idle** if fuel runs out and **Offline** if maintenance can't be paid — so income is a real balancing act, not a set-and-forget rate. An **Overclock** toggle doubles burn and output but triples maintenance, giving players an active throughput-vs-stability lever. `Efficiency = actual output / theoretical output` is the Tier-3 optimization target.

**Goals stay in money, not Wattage.** Wattage remains an internal production stat; using it as the goal would introduce a second goal currency, so money remains the single progress measure here as on every other planet.

#### UI wireframe — Regular Eggspedition

```text
HEADER: [Chip: Arcturus] [T1] [Eggs: 1.0e4 | $ 2.5e3 | Chickens: 50 | Power: 1 W/s] [Harvester hidden]
+--------------------------------------------------------------------------------------+
| GOAL: Earn $1.0e4 cumulative with a generator online ------------ [======>----] 62%   |
+--------------------------------------------------------------------------------------+
| RESOURCES: [Chip: Watt->money x1 • green] [Chip: Overclock OFF • gray]                |
+--------------------------------------------------------------------------------------+
| MECHANICS — Generators (flexRow of bordered cards)                                    |
| +-----------------------------+ +-----------------------------+ +-------------------+ |
| | Gen 1 · Kindling  ONLINE    | | Gen 2 · Reactor  LOCKED     | | Gen 3 · Core      | |
| | Burn: 1 egg/s -> 1 W/s     | | Burn: 10 -> 1e3 W/s        | | 100 -> 1e6 W/s    | |
| | Output: 1 W/s  Efficiency: | | Maint: $50/s               | | Maint: $5e3/s     | |
| |   100%  Maint: $0.50/s     | | Unlock: 1e4 W cumulative   | | Unlock: Tier 2    | |
| | [ - ][1][ + ] [Overclock:  | | [ - ][0][ + ] [Locked]     | | [Locked]          | |
| |   OFF]  [Upgrade: $1e3]    | |                             | |                   | |
| +-----------------------------+ +-----------------------------+ +-------------------+ |
| POWER GRID: [Total: 1 W/s • yellow] [Online: 1/3]                                     |
+--------------------------------------------------------------------------------------+
| FOOTER CHIPS: [Output: 1 W/s • yellow] [Cash Flow: $1/s • green]                      |
+--------------------------------------------------------------------------------------+
```

#### Harvester mode delta

Same card row stays live (fuel still funds income). Below it add:

```text
+--------------------------------------------------------------------------------------+
| HARVESTER: Foundational Harvester Core ----------------------- Build 38%              |
| Needs: Eggs 1e6 | Chickens 1e4 | Money $1e7   Yields: Unstable Particles              |
| CONTRIBUTE: [Eggs -][##][+][Contribute] [Chickens -][##][+][Contribute]               |
|             [Money -][##][+][Fund]                                                    |
| MILESTONES: [x] Site Prep [>] Core Assembly [ ] Grid Link [ ] Activation              |
| Persistence on completion: Regular T1 progress retained                              |
+--------------------------------------------------------------------------------------+
```

#### Planet-specific research

Paid in money, rendered under common research in `Research.svelte` (matching `planets[0].research`).

| `title` | Effect | `baseCost` | `costScale` | `maxLevels` | Why it helps |
|---|---|---:|---:|---:|---|
| High Voltage Transmission Lines *(exists)* | ×3 Watt→money value | 0.5 | 1.15 | 1 | Directly multiplies the only money source; existing content, keep as the Tier-1 payoff. |
| Superconducting Coils | −15% burn rate per level (more Watts per egg) | 1e3 | 1.5 | 10 | Attacks the fuel bottleneck — the core constraint of the planet. |
| Grid Load Balancing | −20% generator maintenance per level | 1e5 | 2.0 | 8 | Makes high-tier generators sustainable, enabling Overclock windows. |
| Dark Matter Containment | +25% Dark Egg production per level | 1e4 | 1.8 | 15 | Scales the input so higher generator tiers can be fed continuously. |

#### First-pass balancing

| Lever | T1 | T2 | T3 | Notes |
|---|---|---|---|---|
| Goal | Earn $1e4 cumulative, 1 generator online | Earn $1e7 with Gen 2 online | Earn $1e10 at ≥80% efficiency with all 3 gens | Bar fills on cumulative money, not current balance. |
| Starting resources (foothold after T1) | 0 / 1e3 eggs | 1e4 eggs, Gen 1 owned | 1e6 eggs, Gen 2 owned | Reduces re-entry friction per design doc §2.2. |
| Dark Egg production | 1 × chickens/s | same, boosted by research | same | No direct egg sale at any tier. |
| Generator unlocks | Gen 1 | Gen 1–2 | Gen 1–3 | Outputs 1 / 1e3 / 1e6 W/s per existing `extraData`. |
| Upgrade cost scaling | ×1.15 per level | ×1.5 per level | ×2 per level | Replaces current `generatorCostScale = 1`. |
| Gimmick parameter | Burn 1→1 W, maint $0.5/s | 10→1e3 W, $50/s | 100→1e6 W, $5e3/s | Overclock: 2× burn/output, 3× maint. |
| Pressure / failure | Fuel out → Idle | Maintenance unpaid → Offline | Efficiency <80% stalls T3 | No hard run reset; stalls instead. |
| Reward (Egg Value bonus) | +2% | +5% | +10% | Fills `bonusValues[]`; Harvester T4/T5/T6 add +15% / +25% / +50%. |

---

### 4.2 Ravnar — Time

#### Mechanic, deepened

Time Eggs lay normally, but every unit of production feeds **Temporal Flux**. Flux is a 0–100% meter: `productionMultiplier = 1 − flux^1.5` for both egg laying and chicken gain, so low flux barely matters and high flux strangles the run. Unmanaged flux is a *constant threat* — at 100% the run is effectively dead in the water, and there must be a consequence for letting it get there.

Flux rises with output (e.g. +0.5% per 100 eggs/s) and **decays when production is throttled** (−1%/s while idle), which creates a natural "push / rest" rhythm. Two control tools and one emergency consequence give the player agency:

- **Emergency Vent** — instant −30% flux, limited charges per run.
- **Time Dilation** — halve production *and* flux gain for 30s, 90s cooldown.
- **Timeline Regenerator** — **replaces Chrono Flush**. It stays locked until flux reaches an extreme threshold (test ≥95%), and activating it **entirely resets the run on the planet**: eggs, chickens, money, vent charges, and flux all return to zero and the tier restarts. It is the escape hatch for a run the player has already lost, not a routine flush — there is no cheap way to buy flux relief.

Tier challenges restrict which vents and how many charges. The header shows `Flux: 71% (Rising)` and remaining vent pips; the Regenerator shows as locked until the threshold is crossed. Note that this is the one planet with an intentional hard reset — see §6.

#### UI wireframe — Regular Eggspedition

```text
HEADER: [Chip: Ravnar] [T2] [Eggs: 4.2e6 | $ 8e4 | Chickens: 300 | Flux: 71% (Rising)] [Harvester hidden]
+--------------------------------------------------------------------------------------+
| GOAL: Produce 1e8 Time Eggs with flux never above 85% -------- [======>-----] 54%     |
+--------------------------------------------------------------------------------------+
| RESOURCES: [Chip: Prod 40% • red] [Chip: Vent charges 2 • blue]                       |
+--------------------------------------------------------------------------------------+
| MECHANICS — Temporal Flux Control (flexRow of bordered cards)                         |
| +-------------------------------+ +--------------------------------+                |
| | Temporal Flux  RISING         | | Vent Array   ● ● ○ (2 left)    |                |
| | Capacity: [########--] 71%    | | [Emergency Vent] -30% flux     |                |
| | Prod: 40%  Chicken gain: 40%  | | [Time Dilation] 30s, CD 90s    |                |
| | Gain: +0.5%/s @ 100 eggs/s    | | [Timeline Regenerator] LOCKED  |                |
| | Decay (idle): -1%/s           | |   Unlocks at flux >=95%        |                |
| |                               | |   Warning: resets the run      |                |
| +-------------------------------+ +--------------------------------+                |
| PROJECTION: [Peak flux: 88% in 60s] [Safe window: 45s]                                |
+--------------------------------------------------------------------------------------+
| FOOTER CHIPS: [Output: 4e4 eggs/s • blue]                                             |
+--------------------------------------------------------------------------------------+
```

#### Harvester mode delta

```text
+--------------------------------------------------------------------------------------+
| HARVESTER: Stabilization Array Expansion ---------------------- Build 51%             |
| Needs: Eggs 1e8 | Chickens 1e5 | Money $1e9   Yields: Singularity Cores               |
| CONTRIBUTE: [Eggs/Chickens/Money steppers] + [Flux card + vent pips stay active]       |
| MILESTONES: [x] Anchor Frame [x] Core Sync [>] Stabilizer [ ] Activation              |
| Persistence on completion: T4 keeps Reg T1; T6 keeps all Regular tiers               |
+--------------------------------------------------------------------------------------+
```

#### Planet-specific research

| `title` | Effect | `baseCost` | `costScale` | `maxLevels` | Why it helps |
|---|---|---:|---:|---:|---|
| Flux Dampeners | −10% flux gain per level | 1e3 | 1.6 | 10 | Directly widens the safe operating window. |
| Temporal Anchors | +1 Emergency Vent charge per level | 1e6 | 3.0 | 3 | More mistakes/tactical pushes allowed per run. |
| Entropy Siphon | +15% Time Egg value per level | 1e4 | 1.7 | 20 | Turns surviving high-output windows into more money for tiers. |

**Not researchable:** the Timeline Regenerator's threshold and reset effect are fixed. Making it cheaper or gentler via research would defeat its purpose as the consequence for unmanaged flux.

#### First-pass balancing

| Lever | T1 | T2 | T3 | Notes |
|---|---|---|---|---|
| Goal | Produce 1e5 eggs, flux <70% | Produce 1e8, ≤2 vents used | Produce 1e12, flux never >85% | Goal checks *peak* flux, not end flux. |
| Starting resources | 0 | 1e5 eggs, 3 vents | 1e7 eggs, Flux Dampeners L5 | Tier-1 foothold applies. |
| Time Egg production | 1 × chickens/s | same | same | Flux gain scales with this. |
| Flux gain / decay | +0.5%/s @ 100 eggs/s; −1%/s idle | +0.7%/s; −1%/s | +1.0%/s; −0.8%/s | Suppression `1 − flux^1.5`. |
| Vent budget | 3 charges, all methods | 2 charges, Emergency + Dilation | 1 charge, Emergency only | Tighter timing each tier. |
| Timeline Regenerator | ≥95% flux, full run reset | same | same | Fixed threshold; not researchable, no egg cost. |
| Pressure / failure | Suppression →0 at 100%; Regenerator resets run | same | same | The *only* intentional hard reset in Eggspeditions. |
| Reward (Egg Laying Rate bonus) | +3% | +8% | +15% | Harvester T4/T5/T6: +20% / +35% / +60%. |

---

### 4.3 Xylok — Peace

#### Mechanic, deepened

Xylok is the deliberate, slow planet: Peace Eggs have a **low, stable value** ($0.01 base) and all local prices are discounted (×0.25), but there is **no internal hatchery and no click-to-hatch** — chickens only appear when the player explicitly chooses to hatch a batch. Hatching has a short incubation delay (3s per batch), so the player plans batches rather than holding a button.

The signature meter is **Serenity** — a yield multiplier (cap +100%) with explicitly visible growth and shrink rules, so the player can always tell what moved it:

- **Grows on its own:** +1% per second of quiet time while the unhatched bank stays within the healthy range (≤10× the last batch size). Serenity accrues passively even when the player isn't hatching.
- **Grows by action:** +2% per completed hatch cycle on top of passive accrual.
- **Shrinks:** −5% per second while the bank exceeds 10× the last batch size — hoarding breaks the rhythm. Completing a hatch while over the threshold also forfeits that cycle's +2%.
- **Never a hard reset:** Serenity only decays back down; it doesn't wipe the run.

Hatch yield is `batch × (1 + Serenity)`. The result is an *active* planet with very low automation, tiny absolute costs, and a meter whose cause-and-effect is readable at a glance.

#### UI wireframe — Regular Eggspedition

```text
HEADER: [Chip: Xylok] [T1] [Eggs: 2.5e5 | $ 1.2e3 | Chickens: 1e4 | Serenity: +24%] [Harvester hidden]
+--------------------------------------------------------------------------------------+
| GOAL: Reach 1e4 chickens with Serenity ≥25% -------------------- [=======>---] 41%     |
+--------------------------------------------------------------------------------------+
| RESOURCES: [Chip: Bank 2.5e5 • blue] [Chip: Local prices x0.25 • green]               |
+--------------------------------------------------------------------------------------+
| MECHANICS — Deliberate Hatching (flexRow of bordered cards)                            |
| +--------------------------------+ +--------------------------------+                |
| | Egg Inventory                  | | Hatchery (manual only)         |                |
| | Peace Eggs: 2.5e5 • blue       | | Batch: [ - ][100][ + ]         |                |
| | Egg value: $0.01 (stable)      | | Incubation: 3s                 |                |
| | Local prices: x0.25            | | Yield: 100 -> 124 chickens     |                |
| | Unhatched bank: 2.5e5          | | [Hatch Selected Eggs]          |                |
| +--------------------------------+ +--------------------------------+                |
| SERENITY: [+24% • green] [Grow: +1%/s passive, +2%/hatch]                             |
|           [Shrink: -5%/s if bank >10x last batch] [Bank: OK]                          |
+--------------------------------------------------------------------------------------+
| FOOTER CHIPS: [Hatch: Manual only • gray]                                            |
+--------------------------------------------------------------------------------------+
```

#### Harvester mode delta

```text
+--------------------------------------------------------------------------------------+
| HARVESTER: Sanctuary Foundation -------------------------------- Build 29%             |
| Needs: Eggs 1e7 | Chickens 1e6 | Money $1e6   Yields: Crystalline Dust                |
| CONTRIBUTE: [steppers + manual Hatch card stays; no automation introduced]             |
| MILESTONES: [>] Foundation [ ] Grove Frame [ ] Canopy Link [ ] Activation             |
+--------------------------------------------------------------------------------------+
```

#### Planet-specific research

| `title` | Effect | `baseCost` | `costScale` | `maxLevels` | Why it helps |
|---|---|---:|---:|---:|---|
| Meditative Incubation | −10% hatch delay per level | 500 | 1.5 | 10 | Shortens the active loop without automating it. |
| Communal Hatchery | +20% chickens per hatch per level | 1e4 | 1.8 | 15 | Scales the only chicken source. |
| Tranquil Markets | further −10% local prices per level | 2e3 | 1.6 | 8 | Deepens the low-cost identity and speeds research buys. |
| Still Waters | −25% Serenity shrink rate per level | 3e3 | 1.8 | 5 | Makes hoarding less punishing while passive growth stays the core rhythm. |

#### First-pass balancing

| Lever | T1 | T2 | T3 | Notes |
|---|---|---|---|---|
| Goal | 1e4 chickens, Serenity ≥25% | 1e6 chickens, Serenity ≥50% | 1e8 chickens, hold Serenity ≥75% for 60s | Serenity is the real challenge, not raw count. |
| Starting resources | 0 | 1e5 eggs, Meditative Incubation L3 | 1e7 eggs, Communal Hatchery L5 | Foothold after T1. |
| Peace Egg value / prices | $0.01; prices ×0.25 | same | same | Stable, low, like Enlightenment pace. |
| Hatch yield / delay | 1 egg → 1 chicken; 3s | +2% Serenity/cycle | +2% Serenity/cycle | Yield = batch × (1 + Serenity). |
| Serenity growth | +1%/s passive + +2%/hatch | same | same | Cap +100%; both sources shown in the card. |
| Serenity shrink | −5%/s while bank >10× last batch | same | −8%/s | No hard reset — just decay. |
| Pressure / failure | Decay only | same | Drop below 75% disqualifies T3 | Slower pace, not punishing. |
| Reward (Enlightenment Egg Value) | ×1.5 | ×3 | ×10 | Base is 1e-7, so multiplicative rewards fit (see `EggManager.js`). |

---

### 4.4 Triton — Darkness

#### Mechanic, deepened

Triton is a two-sided balance band. **Light Output is production-driven, not ambient**: abyssal chickens glow as they lay, so light rises by roughly +1% per 100 Abyss Eggs produced, and decays −0.5%/s when production is throttled. This keeps it distinct from Xylok's Serenity — Serenity is a reward meter you cultivate, Light is a pressure meter created by the player's own output. **Abyssal Eggs** absorb light, so spending them is the *downward* lever. The ratio `Light / Abyss Pressure` must stay in a safe band around 1.0:

- **>1.2 (too bright):** abyssal chickens die — lose 5% of flock per second, scaling with brightness.
- **<0.8 (too dark):** egg value crashes — `value × (ratio/0.8)^2`.
- **0.8–1.2 (balanced):** stable production **and** a ×1.5 egg-value bonus.

The **Eclipse** ability freezes light growth for 20s to buy planning time, but its cost **scales per use within a run** — test `1e4 × 3^(eclipses used this run)` Abyss Eggs, resetting each run — so it cannot be spammed as a permanent safety blanket. The wireframe's balance meter is a center-marked bar with `Too Dark |====|====| Too Bright`, matching design doc 2 §4.4 but with real numbers. This is the tension planet: producing eggs creates the problem, and spending those same eggs on balance competes with selling them for money.

#### UI wireframe — Regular Eggspedition

```text
HEADER: [Chip: Triton] [T3] [Eggs: 6e7 | $ 4e6 | Chickens: 8e5 | Light: 52% | Balance: WATCH] [Harvester hidden]
+--------------------------------------------------------------------------------------+
| GOAL: Produce 1e10 eggs with zero chicken loss -------------- [=======>-----] 68%     |
+--------------------------------------------------------------------------------------+
| RESOURCES: [Chip: Zone WATCH • yellow] [Chip: Abyss spend 1e4 • blue]                  |
+--------------------------------------------------------------------------------------+
| MECHANICS — Darkness Balance (flexRow of bordered cards)                               |
| +--------------------------------+ +--------------------------------+                |
| | Light Balance Meter            | | Balance Levers                 |                |
| | Too Dark [===|=====] Too Bright| | Abyss eggs to apply: [ - ][1e4][ + ]|            |
| | Zone: WATCH  Light: 52%        | | [Apply Balance] -1% light/100 eggs |            |
| | Growth: +1%/100 eggs produced  | | [Eclipse] 20s freeze              |            |
| | Decay: -0.5%/s when throttled  | |   Cost: 1e4 x3^n eggs (scales)     |            |
| | Egg value bonus: x1.0 (unstable)| | Status: DRIFTING                |            |
| +--------------------------------+ +--------------------------------+                |
| RISK: [Bright >1.2 -> -5% flock/s] [Dark <0.8 -> value crash]                          |
+--------------------------------------------------------------------------------------+
| FOOTER CHIPS: [Egg value: x1.0 • yellow]                                              |
+--------------------------------------------------------------------------------------+
```

#### Harvester mode delta

```text
+--------------------------------------------------------------------------------------+
| HARVESTER: Containment Core Activation ----------------------- Build 76%              |
| Needs: Eggs 1e10 | Chickens 1e8 | Money $1e11  Yields: Eclipsed Fluid                  |
| CONTRIBUTE: [steppers] + [Balance meter + Apply/Eclipse stay active]                   |
| MILESTONES: [x] Shell [x] Conduits [>] Core [ ] Seal & Activation                      |
+--------------------------------------------------------------------------------------+
```

#### Planet-specific research

| `title` | Effect | `baseCost` | `costScale` | `maxLevels` | Why it helps |
|---|---|---:|---:|---:|---|
| Light Baffles | −15% production-driven light growth per level | 2e3 | 1.6 | 10 | Buys time between balance adjustments. |
| Abyssal Absorption | +25% light reduction per Abyss Egg per level | 5e4 | 1.9 | 12 | Makes each balancing spend more effective. |
| Eclipse Engine | +5s Eclipse duration per level | 1e6 | 2.5 | 5 | Extends safe planning windows for T3. |

**Not researchable:** Eclipse's per-use cost scaling is fixed so repeated use always gets more expensive; only its duration is upgradeable.

#### First-pass balancing

| Lever | T1 | T2 | T3 | Notes |
|---|---|---|---|---|
| Goal | Hold balance 60s | Produce 1e7 eggs, in-band ≥80% of time | Produce 1e10, zero chicken loss | Loss counter is explicit in T3. |
| Starting resources | 0 | 1e6 Abyss eggs | 1e9 Abyss eggs, Abyssal Absorption L5 | Foothold after T1. |
| Abyss Egg production | 1 × chickens/s | same | same | Also the balancing currency. |
| Light growth / absorption | +1%/100 eggs produced; −0.5%/s idle | +1.5%/100; −1.2% | +2%/100; −1.5% | Safe band 0.8–1.2; growth is production-driven. |
| Eclipse cost | 1e4 × 3^n eggs per run | same | same | n = eclipses used this run; resets each run. |
| Balance consequences | >1.2: −5%/s flock; <0.8: value crash | same | losses disqualify T3 | In-band: ×1.5 value. |
| Pressure / failure | No hard reset; losses/crash only | same | same | Pure balancing tension. |
| Reward (Chicken Gain bonus) | +5% | +12% | +25% | Harvester T4/T5/T6: +30% / +50% / +80%. |

---

### 4.5 Hereth — Lava

#### Mechanic, deepened

Hereth turns Lava Eggs into a small industrial economy with **eight fake stock tickers** based on metallic resources. The refiner converts Lava Eggs into physical resource units, which the planet **stores per resource**; the market board shows each ticker's price, trend, the player's holdings, and stored units.

| Ticker | Base price |
|---|---:|
| $IRON | $10 |
| $STEL | $50 |
| $COPR | $100 |
| $TITN | $500 |
| $STNE | $250 |
| $PLAT | $5e3 |
| $GOLD | $2e4 |
| $SLVR | $1e3 |

Each ticker drifts 2%/s toward its base price, and the board computes a **trend (↑ / ↓ / →)** from recent price history so the player can read the market rather than guess. Three actions:

- **Buy stock** — spend money to buy shares; demand pushes the price up.
- **Sell stock** — sell shares back; supply pushes it down.
- **Dump resource** — release stored refined units onto the market; floods supply and pushes the price down ~8% per 100 units. This is the saturation lever, now grounded in a real stored inventory rather than an abstract "saturate" button.

The loop is: refine Lava Eggs → store resource → dump to depress a ticker → buy cheap stock → let the market recover (or withhold) → sell high. If any ticker falls below 5% of base, a **devaluation event** multiplies all money by 0.9 (stacking) and drops Market Health; health regenerates slowly near base prices.

Refining, Analytics/Trend Analysis, and Hedging scale profits and readability; Hedging reduces devaluation severity. The planet rewards reading a fake market without bottoming it out — the "monetary devaluation" consequence from design doc 2 §4.5 made concrete.

#### UI wireframe — Regular Eggspedition

```text
HEADER: [Chip: Hereth] [T2] [Eggs: 3e7 | $ 6e7 | Chickens: 4e5 | Market Health: 58 (Caution)] [Harvester hidden]
+--------------------------------------------------------------------------------------+
| GOAL: Reach $1e8 in portfolio value with no devaluation -------- [=======>---] 49%     |
+--------------------------------------------------------------------------------------+
| RESOURCES: [Chip: Holdings 40 sh • blue] [Chip: Stored units 7k • blue]                 |
+--------------------------------------------------------------------------------------+
| MECHANICS — Refiner & Market Board (flexRow of bordered cards)                         |
| +--------------------------------+ +--------------------------------+                |
| | Refiner                        | | Market Board (8 tickers)       |                |
| | Lava Eggs -> Resource: [select]| | $IRON $10   ↑  hold 0  store 2k|                |
| | Convert: [ - ][1000][ + ]      | | $STEL $50   →  hold 40 store 0 |                |
| | Output: +100 units             | | $COPR $100  ↓  hold 0  store 5k|                |
| | [Refine]  [Sell Eggs]          | | $TITN $500  ↑  ...             |                |
| | Storage: IRON 2k | COPR 5k ... | | $STNE $250 ... $PLAT $5e3 ...  |                |
| +--------------------------------+ | $GOLD $2e4 ... $SLVR $1e3 ...  |                |
|                                | | [Buy] [Sell] [Dump Resource]   |                |
|                                | +--------------------------------+                |
| MARKET HEALTH: [58/100] [Devaluation events: 0] [Trend: 5 ↑ / 2 ↓]                     |
+--------------------------------------------------------------------------------------+
| FOOTER CHIPS: [Trend up: 5 • green] [Trend down: 2 • red]                              |
+--------------------------------------------------------------------------------------+
```

The eight tickers are a scrollable price list in the real UI; the wireframe abbreviates the middle entries with `...`.

#### Harvester mode delta

```text
+--------------------------------------------------------------------------------------+
| HARVESTER: Processing Rig & Smelter Link ---------------------- Build 44%             |
| Needs: Eggs 1e9 | Chickens 1e7 | Money $1e10  Yields: Radioisotope Amalgam            |
| CONTRIBUTE: [steppers] + [Market board stays; health must stay >30 to fund]            |
| MILESTONES: [x] Excavation [>] Rig Assembly [ ] Smelter Link [ ] Activation           |
+--------------------------------------------------------------------------------------+
```

#### Planet-specific research

| `title` | Effect | `baseCost` | `costScale` | `maxLevels` | Why it helps |
|---|---|---:|---:|---:|---|
| Refining Furnaces | +20% material per conversion per level | 5e3 | 1.7 | 15 | More units to trade per egg spent. |
| Market Analytics | +10% sell price per level; L3+ reveals a 30s trend forecast | 2e5 | 2.0 | 10 | Improves every transaction and makes the ↑/↓ readouts actionable. |
| Hedging Protocols | −50% devaluation severity per level | 1e7 | 3.0 | 4 | Makes aggressive manipulation survivable for T3. |

#### First-pass balancing

| Lever | T1 | T2 | T3 | Notes |
|---|---|---|---|---|
| Goal | $1e5 via trading | $1e8, health >50 | $1e11, zero devaluations | Track events, not just money. |
| Starting resources | 0 | 1e6 Lava eggs | 1e8 Lava eggs, Refining L5 | Foothold after T1. |
| Lava Egg production / value | 1 × chickens/s; sellable | same | same | Only planet where eggs sell directly. |
| Conversion | 100 eggs → 10 stored units | +Refining bonus | +Refining bonus | Eight metallic tickers; storage is per resource. |
| Price drift / influence | 2%/s to base; ±8%/100 units dumped | same | same | Buy/Sell move demand; Dump floods supply; trend = ↑/↓/→. |
| Pressure / failure | index <5% base → money ×0.9 | same, stacks | any event disqualifies | Health regenerates slowly. |
| Reward (Research Discount) | 2% | 5% | 10% | Harvester T4/T5/T6: 12% / 18% / 25%. |

---

### 4.6 Malak — Light

#### Mechanic, deepened

Light Eggs can be **sold** for money or **fed to the Orb**. Feeding grows two things: **Influence** (the Orb's sphere, which raises egg value by +10% per influence) and **Value** (base $1/egg × (1 + 0.1 × Influence)). Feed cost scales—`base 10 eggs × 1.5^Influence`—and the Orb decays if neglected: −1 Influence every 30s idle and −2%/s Value toward base. Staying fed grants a "Radiant" state that adds another +10% value.

The **Nova** ability is a major cash-out, not a cheap trick: it **requires Influence ≥ 50** to unlock and **consumes 90% of current Influence** (leaving ~10% intact), in exchange for a large money burst of `Value × 100 × Influence spent` plus a decay-timer reset. At Influence 100 that spends 90 and pays `Value × 9000` — big enough that committing to it is a real decision, and small Orbs can't farm it. Unlike Hereth's market, Malak's risk is *neglect*, making it the "upkeep" planet. Its Soul Egg Gain reward ties the light theme to the meta economy.

#### UI wireframe — Regular Eggspedition

```text
HEADER: [Chip: Malak] [T2] [Eggs: 8e6 | $ 2e7 | Chickens: 6e5 | Influence: 42 | Decay: WATCH] [Harvester hidden]
+--------------------------------------------------------------------------------------+
| GOAL: Reach Influence 50 with Orb Value > $1e4 ----------------- [=======>---] 58%     |
+--------------------------------------------------------------------------------------+
| RESOURCES: [Chip: Value $53/egg • yellow] [Chip: Decay 22s • orange]                  |
+--------------------------------------------------------------------------------------+
| MECHANICS — Orb Growth & Decay (flexRow of bordered cards)                             |
| +--------------------------------+ +--------------------------------+                |
| | The Orb                        | | Feed / Sell Decisions          |                |
| | Influence: 42  Value: $53/egg  | | Feed Orb: [ - ][100][ + ]      |                |
| | Radius: Large  Trend: Rising   | | Feed cost: 1.2e8 eggs (scales) |                |
| | Decay: -1 inf/30s, -2%/s value | | Sell Eggs: [ - ][1e4][ + ]     |                |
| | State: RADIANT (+10% value)    | | [Feed] [Sell $5.3e5]           |                |
| |                                | | [Nova] LOCKED (needs Inf 50)   |                |
| |                                | |   spends 90% Inf, huge payout  |                |
| +--------------------------------+ +--------------------------------+                |
| INDICATORS: [Next feed cost x1.5] [Decay timer: 22s]                                  |
+--------------------------------------------------------------------------------------+
| FOOTER CHIPS: [Radiant bonus: +10% • green]                                          |
+--------------------------------------------------------------------------------------+
```

#### Harvester mode delta

```text
+--------------------------------------------------------------------------------------+
| HARVESTER: Radiant Collector Frame ---------------------------- Build 33%             |
| Needs: Eggs 1e8 | Chickens 1e7 | Money $1e9   Yields: Hardlight                        |
| CONTRIBUTE: [steppers] + [Orb feed/sell card stays; decay can undo funded progress]    |
| MILESTONES: [>] Collector Frame [ ] Lens Array [ ] Amplifier Core [ ] Activation      |
+--------------------------------------------------------------------------------------+
```

#### Planet-specific research

| `title` | Effect | `baseCost` | `costScale` | `maxLevels` | Why it helps |
|---|---|---:|---:|---:|---|
| Lens Focusing | −5% feed-cost scaling exponent per level (1.5 → 1.45 …) | 1e4 | 2.0 | 8 | Keeps high-influence growth affordable. |
| Photonic Reserves | −20% decay rate per level | 1e5 | 2.0 | 10 | Reduces upkeep pressure during long tiers. |
| Radiant Harvest | +15% egg value per Influence per level | 1e6 | 2.5 | 10 | Rewards committing to a large Orb. |
| Nova Catalyst | +25% Nova payout per level | 5e6 | 2.2 | 8 | Makes the expensive 90%-Influence cash-out worth timing. |

#### First-pass balancing

| Lever | T1 | T2 | T3 | Notes |
|---|---|---|---|---|
| Goal | Influence 10 | Influence 50, value >$1e4 | Influence 200, no decay >10s | Decay timer is explicit in T3. |
| Starting resources | 0 | 1e6 Radiant eggs | 1e8 Radiant eggs, Lens Focusing L4 | Foothold after T1. |
| Radiant Egg production | 1 × chickens/s | same | same | Sold or fed, never burned. |
| Feed cost / value | 10 × 1.5^Inf eggs; $1 × (1+0.1×Inf) | same | same | Radiant state +10% value. |
| Decay | −1 Inf/30s; −2%/s value | −1 Inf/25s; −3%/s | −1 Inf/20s; −5%/s | Nova resets decay, costs 90% of Inf. |
| Nova | Inf ≥50, spends 90% Inf, payout `Value × 100 × spent` | same | same | One-shot cash-out; rebuild required. |
| Pressure / failure | Decay only, no hard reset | same | decay >10s disqualifies | Upkeep, not punishment. |
| Reward (Soul Egg Gain bonus) | +2% | +5% | +12% | Harvester T4/T5/T6: +15% / +30% / +60%. |

---

## 5. Cross-Planet Balancing Framework

### 5.1 Tier goal curve (first pass)

Use cumulative production/currency for goals, never the current balance — this prevents "hold one big payout" cheese and matches the progress-bar mental model in design doc 2 §5.2.

| Tier | Regular goal shape | Reward tier | Harvester equivalent |
|---|---|---|---|
| T1 | One mechanic working + a small threshold ($1e4 / 1e5 eggs / 1e4 chickens) | Small bonus (2–5%) | Build 1 — preserves Regular T1 |
| T2 | Introduce the second decision (efficiency, vent limit, balance band, market health, decay) | Medium bonus (5–15%) | Build 2 — deeper persistence |
| T3 | Sustained optimization with a constraint (≥80% efficiency, no losses, no devaluation, no decay) | Large bonus (10–25%) | Build 3 — preserves all Regular tiers |

### 5.2 Discovery cost lever

Current code: `1000 × 10^planetsUnlocked` → **1e3, 1e4, 1e5, 1e6, 1e7, 1e8 Soul Eggs**. Against Soul-Egg gain `floor(sqrt(sqrt(money)))`, the upper planets demand roughly 1e32 money to afford — reachable only at the very endgame. Test a gentler curve as an alternative:

| Curve | Planet 1–6 costs (Soul Eggs) |
|---|---|
| Current ×10 | 1e3, 1e4, 1e5, 1e6, 1e7, 1e8 |
| Test ×5 | 1e3, 5e3, 2.5e4, 1.25e5, 6.25e5, 3.1e6 |
| Test ×3 | 1e3, 3e3, 9e3, 2.7e4, 8.1e4, 2.4e5 |

Pick the curve that makes the *sixth* planet a meaningful late-game goal without a soul-egg grind wall.

### 5.3 Research currency rule

- **Default / least code:** pay planet research in **money** using the existing `ResearchManager` pricing helpers (matches the existing `baseCost = 0.5`, `costScale = 1.15` Arcturus entries).
- **Test alternative:** pay in the **planet's own egg** (Dark Energy, Time, Peace, Abyss, Lava, Radiant). This keeps planet progression isolated from the main economy (design doc 2 §3.2) and makes "produce more of the signature egg" the universal research engine.
- **Harvester research:** pay in the planet's `harvesterResources` material, tying research to ascension progression.

Planet research should appear in `Research.svelte` under common research when a planet is active (the existing placeholder at lines 112–114). Confirm the Research tab is reachable during a planet session, since the global header is replaced — this is a UI-flow decision, not a code change.

### 5.4 Harvester persistence and materials

| Planet | Harvester material (`AscensionManager.js`) | Persistence at T4 / T5 / T6 |
|---|---|---|
| Arcturus | Unstable Particles | Reg T1 / deeper / all Regular |
| Ravnar | Singularity Cores | Reg T1 / deeper / all Regular |
| Xylok | Crystalline Dust | Reg T1 / deeper / all Regular |
| Triton | Eclipsed Fluid | Reg T1 / deeper / all Regular |
| Hereth | Radioisotope Amalgam | Reg T1 / deeper / all Regular |
| Malak | Hardlight | Reg T1 / deeper / all Regular |

`bonusValues[]` is empty for all six planets — populate it with the Regular + Harvester reward numbers in each Section 4 table.

---

## 6. Suggested Test Order & Open Questions

**Test order (one planet at a time, Arcturus first since it is implemented):**

1. Fill `bonusValues[]` and the three generator arrays in `planets[0].extraData`; set `generatorCostScale` > 1. Verify the existing wireframe renders all three cards.
2. Add the Goal/Progress strip to the body (shared across all planets). Risk/tip copy is deferred to a future help menu — no Alerts strip.
3. Tune Arcturus burn/maintenance/output until T1 completes in ~10 minutes of active play; then clone the skeleton for Ravnar (meter + vents).
4. Add the three or four researches per planet and confirm each one targets that planet's bottleneck (a research that just says "+% egg value" is a fallback, not a solution).
5. Only then tune the discovery cost curve and Harvester thresholds, since those depend on how long Regular tiers actually take.

**Open questions / decisions needed from the designer:**

- **Research currency:** money (least work) or planet egg (best isolation)? Section 5.3 recommends testing both.
- **Arcturus goal currency:** settled on money; Wattage stays an internal production stat. Confirm no second goal attribute is wanted.
- **Ravnar Timeline Regenerator:** confirm the ≥95% flux unlock and full run reset. This replaces Chrono Flush and is the only intentional hard reset; all other planets remain stall/loss-only.
- **Triton Light Output:** recommended making it production-driven (+1% per 100 eggs produced) so it isn't a passive "grows on its own" meter like Serenity. If you prefer ambient glow, say so and I'll revert that row.
- **Triton Eclipse scaling:** confirm `1e4 × 3^n` per run (n = uses this run) as the anti-abuse cost; only duration is researchable.
- **Xylok automation:** "manual only" remains a hard rule; hatch-delay research is capped, never reaches zero.
- **Hereth tickers:** confirm the eight tickers exactly as given (`$IRON`, `$STEL`, `$COPR`, `$TITN`, `$STNE`, `$PLAT`, `$GOLD`, `$SLVR`) and the base prices in §4.5 — these are first-pass guesses except the ticker names.
- **Malak Nova:** confirm Inf ≥50 unlock, 90% Influence consumed, and `Value × 100 × spent` payout.
- **Planet research visibility:** confirm the Research tab remains usable during a planet session given the header replacement.
- **Harvester contribution scope:** design doc 2 says eggs + chickens + money; confirm each planet's material is produced *from* those contributions rather than being a fourth input.
- **Help menu:** alerts/tips are deferred; confirm a help menu is planned so that copy has a home.

---

## 7. Summary of New Content Added

- **6 Regular-mode wireframes** + 6 Harvester deltas, all in the `Chip`/`bordered`-card grammar established by `Arcturus.svelte`, with **no Alerts footer** and **no Chips duplicating header values**.
- **20 planet-specific researches** (3 each for Arcturus, Ravnar, Triton, Hereth; 4 each for Xylok and Malak to support their expanded mechanics), each aimed at a concrete bottleneck, with costs/scales/levels in the existing research schema.
- **6 first-pass balancing tables** (goals, production, scaling, pressure, rewards) plus a cross-planet tier curve, discovery-cost alternatives, research-currency rule, and harvester persistence map.
- **Revised mechanics per feedback:** money-only goals; Ravnar's Timeline Regenerator full-reset escape hatch; explicit Xylok Serenity growth/shrink; production-driven Triton light with scaling Eclipse cost; Hereth's eight metallic tickers with buy/sell/dump and stored resources; Malak's high-cost Nova.
- **A concrete test order** and a list of decisions needed before implementation.
