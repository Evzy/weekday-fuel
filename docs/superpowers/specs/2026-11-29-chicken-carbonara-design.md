# Chicken fettuccine carbonara

Date: 2026-11-29. Approved by Evan in chat.

## Problem

The buffalo chicken mac & cheese (`buffalomac`) still isn't working in the kitchen. The cheese sauce is the part that fails. Evan is switching that meal to a store-bought carbonara, keeping the Sunday chicken and the fresh fettuccine.

## Decision

Replace the cheese sauce with one pour of Leggo's Creamy Carbonara. No egg and no Chobani: the chicken and pasta already cover the protein, and both additions add a step that can go wrong.

Replace the buffalo chicken mac with a new meal, id `carbonara`. The mac (`buffalomac`) is discontinued: it leaves the meal list, the amounts, and the Fewest-items week. Days already saved with `buffalomac` stay in the data and show as a blank until Evan swaps them. No id rewrite.

## Sauce

New catalogue item `carbonara`:

- `sec: 2`, `name: "Carbonara sauce"`, `short: "Carbonara"`, `unit: "g"`, `same: false`.
- Woolworths, checked live 2026-11-29, in stock: Leggo's Creamy Carbonara Pasta Sauce 490g, stockcode 6038784, `https://www.woolworths.com.au/shop/productdetails/6038784/leggo-s-creamy-carbonara-pasta-sauce`, size 490, price 3.30.
- Coles does not stock that 490 g jar. Use Leggos Carbonara Pasta Sauce Jar 540g, id 1825331, `https://www.coles.com.au/product/leggos-carbonara-pasta-sauce-jar-540g-1825331`, price 4.60, checked 2026-11-29, with its own panel: 300 kJ per 100 g, P 1.4, C 6.7, F 4.3.

`MACROS.carbonara` woolies, per 100g, `src: "label"`, checked 2026-11-29:

- 297 kJ. Store kcal as 71.0 (297 / 4.184, one decimal, same as the other panels).
- P 1.4, C 6.1, F 4.5. Fibre not listed. Sodium 348 mg.
- Serving on the label is 122 g (4 per 490 g jar): about 87 kcal, 1.7 g P, 7.4 g C, 5.5 g F.

## Meal (`carbonara`)

- New meal. `id: "carbonara"`, `name: "Chicken fettuccine carbonara"`, `cuisine: "Italian"`, `mins: 6`, `prep: "quick"`, `batch: ["chicken"]`.
- `core` is "150g cooked chicken breast (Sunday batch)".
- No `remake`.
- `AMOUNTS.carbonara`: `breast: 200`, `freshpasta: { L: 50, S: 80, X: 110 }`, `carbonara: 122`, `fzbroc: 100`. Delete `AMOUNTS.buffalomac`. Evaporated milk stays in the catalogue for the schnitzel. Garlic stays for the other meals.
- The Fewest-items week dinners that were `buffalomac` become `carbonara`.
- Portion `what`: L "Small serve of fettuccine", S "Fettuccine", X "Big serve of fettuccine".
- `extras`: `["Salt for the pasta water"]`.
- Steps, with no gram or mL amounts:
  1. "Boil the kettle, pour it into a saucepan with a pinch of salt and bring it back to the boil on high. Microwave the broccoli, covered, for 3 min."
  2. "Cook the fettuccine for 2 min, then drain it."
  3. "Warm the carbonara sauce with the torn Sunday chicken until hot, then toss it through the fettuccine and broccoli."
- Note: "A jar of carbonara replaces the cheese sauce: pour it in and heat. Nothing to melt. One 490g jar is four pours, and this dinner is on the plan three times a week."
- Recompute `cost` so Standard matches the catalogue per-serve cost averaged over both stores.

Pasta amounts stay at 50 / 80 / 110 g, the serves Evan already uses. With the Woolworths panels, broccoli included, the portions come out about:

| Portion | kcal | protein |
| --- | --- | --- |
| L | 491 | 56 g |
| S | 593 | 60 g |
| X | 695 | 64 g |

Light and Standard sit inside the lunch/dinner bands. Loaded is under the 750 kcal guideline. That miss is accepted. All three clear the 45 g protein minimum and stay under the 65 g guideline.

## Removals

`cheeseslice` and `franks` are used only by the mac. Delete both from `ITEMS` and `MACROS`. Add their ids to `RETIRED` so past orders still show the name: Woolworths 791364 and 759137, Coles 1708600 and 1957139.

Paprika stays. The Sunday chicken step seasons the tray with it, so every meal that uses that batch buys 1 g. The chicken batch lists it in `with`.

`unitG` on a macro panel stays. Drop the test assertions that read `PANELS.cheeseslice`. The synthetic `unitG` test in that file already covers the behaviour, and the deli schnitzel's `unitG: 190` is unchanged.

## Saved data

The meal id `buffalomac` is gone. Planned days, backups and the week template that still say `buffalomac` no longer match a meal. The app keeps those rows and shows them as a blank. No migration. Applying Fewest items again puts `carbonara` on the three dinners. Kitchen stock recorded for `cheeseslice` or `franks` becomes an unknown item. The app already ignores items no longer in the catalogue.

## Rules note

In `.cursor/rules/meals.mdc`, the ready-meal remake example that names the buffalo chicken mac no longer applies. Leave the schnitzel remake. Add the Leggo's carbonara label fact: 297 kJ per 100 g, 122 g pour.

## Tests

- Update the `buffalomac` cheese-slice test and the paprika/garlic amount assertions to the new amounts, the new name, and no `remake`.
- `meal-rules.test.js` passes, including the kcal-versus-macros check. Do not add a band assertion that would fail Loaded.
- Full suite: `node --test "apps/android/app/src/test/js/*.test.js"`.

## Out of scope

An egg stirred in off the heat, or a spoon of Chobani. A fresh bacon carbonara from the fridge. A version bump. That waits for a release task.
