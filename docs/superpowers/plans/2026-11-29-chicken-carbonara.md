# Chicken fettuccine carbonara Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a new meal, chicken fettuccine carbonara (`carbonara`), and discontinue buffalo mac (`buffalomac`).

**Architecture:** One catalogue item (`carbonara`, the sauce) and one macro panel pair replace `cheeseslice`, `franks` and `paprika`. The meal id is `carbonara`, not `buffalomac`. The Fewest-items week dinners move to it. No meal-calc behaviour change beyond dropping the unused paprika unit.

**Executed:** 2026-11-29, inline, with Evan's later choice to add a new meal and drop the mac rather than rename it.

**Tech Stack:** Plain JS assets (UMD modules), `node --test`.

Spec: `docs/superpowers/specs/2026-11-29-chicken-carbonara-design.md`.

## Global Constraints

- Meal id stays `buffalomac`. No migration.
- No egg, no Chobani, no fresh fridge carbonara, no version bump.
- Label values only. Woolworths panel is the 490 g Leggo's jar checked 2026-11-29. Coles does not stock that jar; use the 540 g Leggo's jar below, `same: false`, its own panel.
- Pasta stays 50 / 80 / 110 g. Loaded under 750 kcal is accepted. Do not add a test that fails Loaded for being under 750.
- Commit straight to `main`. Stage files by explicit path only. Never `git stash`, `git clean`, or `git reset --hard`.
- Do not stage the unrelated dirty files already in the tree (`prices.js`, `steps.js`, `targets.js`, `*.kt`, `coles-prices.test.js`, `prices.test.js`, `steps.test.js`, `targets.test.js`).
- Don't touch `platra/`, keystore, `local.properties`, `docs/seed/`, or `.superpowers/`.
- Do not run `scripts/build-macro-panels.mjs`. Edit `macros.js` by hand.
- Full suite at the end: `node --test "apps/android/app/src/test/js/*.test.js"`. No new test file.

## File structure

- Modify `apps/android/app/src/main/assets/weekday_fuel/catalogue.js` — new item, new amounts, retire the two dropped products.
- Modify `apps/android/app/src/main/assets/weekday_fuel/macros.js` — new panel, delete the two dropped panels.
- Modify `apps/android/app/src/main/assets/weekday_fuel/meals.js` — rename, recipe, costs.
- Modify `apps/android/app/src/test/js/catalogue-data.test.js` and `meal-macros.test.js`.
- Modify `.cursor/rules/meals.mdc` — drop the buffalo-mac remake example, add the label fact.

---

### Task 1: Carbonara replaces the cheese sauce

**Files:**
- Modify: `apps/android/app/src/main/assets/weekday_fuel/catalogue.js`
- Modify: `apps/android/app/src/main/assets/weekday_fuel/macros.js`
- Modify: `apps/android/app/src/main/assets/weekday_fuel/meals.js`
- Modify: `apps/android/app/src/test/js/catalogue-data.test.js`
- Modify: `apps/android/app/src/test/js/meal-macros.test.js`
- Modify: `.cursor/rules/meals.mdc`
- Test: `apps/android/app/src/test/js/catalogue-data.test.js`, `apps/android/app/src/test/js/meal-macros.test.js`

**Interfaces:**
- Consumes: `cat.item`, `cat.AMOUNTS`, `cat.RETIRED`, `cat.mealCost(meal, store)`, `cat.usedIn(id)`, `MC.portion(meal, tier, store)`, `PANELS`.
- Produces: `cat.item("carbonara")` with `woolies.stockcode === 6038784` and `coles` url ending `1825331`. `AMOUNTS.buffalomac` is `{ breast: 200, freshpasta: { L: 50, S: 80, X: 110 }, carbonara: 122, fzbroc: 100 }`. `PANELS.carbonara.woolies` is `{ k: 71, p: 1.4, c: 6.1, f: 4.5 }` per 100 g and `PANELS.carbonara.coles` is `{ k: 71.7, p: 1.4, c: 6.7, f: 4.3 }`. Meal id `buffalomac`, name `Chicken fettuccine carbonara`, no `remake`. `MC.portion("buffalomac", "S", "woolies")` is `{ k: 593.1, p: 60.1 }`.

- [ ] **Step 1: Write the failing tests**

In `catalogue-data.test.js`, replace the two `buffalomac` lines inside "former extras are catalogue items used by meals":

```js
  assert.equal(cat.AMOUNTS.buffalomac.paprika, 1);
  assert.equal(cat.AMOUNTS.buffalomac.garlic, 5);
```

with:

```js
  assert.equal(cat.AMOUNTS.buffalomac.carbonara, 122);
  assert.equal(cat.usedIn("paprika").length, 0);
```

Replace the whole test `buffalomac uses cheese slices, not shredded cheese` with:

```js
test("buffalomac is chicken carbonara, and the cheese sauce products are retired", () => {
  const a = cat.AMOUNTS.buffalomac;
  assert.deepEqual(a, {
    breast: 200,
    freshpasta: { L: 50, S: 80, X: 110 },
    carbonara: 122,
    fzbroc: 100,
  });
  assert.equal(cat.item("cheeseslice"), undefined);
  assert.equal(cat.item("franks"), undefined);
  assert.ok(cat.RETIRED.woolies["791364"]);
  assert.ok(cat.RETIRED.coles["1708600"]);
  assert.ok(cat.RETIRED.woolies["759137"]);
  assert.ok(cat.RETIRED.coles["1957139"]);
  const sauce = cat.item("carbonara");
  assert.equal(sauce.unit, "g");
  assert.equal(sauce.same, false);
  assert.equal(sauce.woolies.stockcode, 6038784);
  assert.equal(sauce.woolies.price, 3.3);
  assert.equal(sauce.woolies.size, 490);
  assert.equal(cat.colesId(sauce.coles), "1825331");
  assert.equal(sauce.coles.price, 4.6);
  assert.equal(sauce.coles.size, 540);
  const { MEALS } = require("../../main/assets/weekday_fuel/meals.js");
  const meal = MEALS.find((m) => m.id === "buffalomac");
  assert.equal(meal.name, "Chicken fettuccine carbonara");
  assert.equal(meal.cuisine, "Italian");
  assert.equal(meal.mins, 6);
  assert.equal(meal.remake, undefined);
  assert.equal(meal.t.L.cost, 5.06);
  assert.equal(meal.t.S.cost, 5.54);
  assert.equal(meal.t.X.cost, 6.01);
  assert.equal(meal.t.L.what, "Small serve of fettuccine");
  assert.equal(meal.t.S.what, "Fettuccine");
  assert.equal(meal.t.X.what, "Big serve of fettuccine");
  const s = MC.portion("buffalomac", "S", "woolies");
  assert.equal(s.k, 593.1);
  assert.equal(s.p, 60.1);
  const x = MC.portion("buffalomac", "X", "woolies");
  assert.equal(x.k, 695.4);
  assert.equal(x.p, 64.2);
});
```

`catalogue-data.test.js` already imports `MC`. Add `const { MEALS } = require(...)` inside the test as shown, so the top of the file stays as it is.

In `meal-macros.test.js`, delete the two tests `buffalomac Standard cheese slices: 3 Kraft slices at Woolworths` and `buffalomac cheese slices at Coles count 20.8 g a slice`. Leave the synthetic `unitG` test above them.

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `node --test apps/android/app/src/test/js/catalogue-data.test.js`

Expected: FAIL. `carbonara` is missing and the meal is still named Buffalo chicken mac & cheese.

- [ ] **Step 3: Catalogue**

In `RETIRED.coles`, add after the `8145335` line:

```js
      "1708600": { name: "Coles Simply Sandwich Slices 24 Pack 500g", url: "https://www.coles.com.au/product/coles-simply-sandwich-slices-24-pack-500g-1708600" },
      "1957139": { name: "Frank's Redhot Original Sauce 148mL", url: "https://www.coles.com.au/product/frank's-redhot-original-sauce-148ml-1957139" },
```

In `RETIRED.woolies`, add after the `729026` line:

```js
      "791364": { name: "Kraft Singles Original 432g", url: "https://www.woolworths.com.au/shop/productdetails/791364/kraft-singles-original-original" },
      "759137": { name: "Frank's RedHot Original Cayenne Pepper Hot Sauce 148mL", url: "https://www.woolworths.com.au/shop/productdetails/759137/frank-s-redhot-original-cayenne-pepper-hot-sauce" },
```

Delete the whole `cheeseslice` item (the object whose `id` is `"cheeseslice"`).

Replace the whole `franks` item with:

```js
    {
      id: "carbonara", sec: 2, name: "Carbonara sauce", short: "Carbonara", unit: "g", note: "Woolworths jar is 490g. Coles doesn't stock that jar; its Leggo's carbonara is 540g. One pour is 122g either way", same: false,
      coles: { name: "Leggos Carbonara Pasta Sauce Jar 540g", url: "https://www.coles.com.au/product/leggos-carbonara-pasta-sauce-jar-540g-1825331", size: 540, price: 4.6, checked: "2026-11-29" },
      woolies: { name: "Leggo's Creamy Carbonara Pasta Sauce 490g", url: "https://www.woolworths.com.au/shop/productdetails/6038784/leggo-s-creamy-carbonara-pasta-sauce", stockcode: 6038784, size: 490, price: 3.3, checked: "2026-11-29" },
    },
```

Replace `AMOUNTS.buffalomac` with:

```js
    buffalomac: { breast: 200, freshpasta: { L: 50, S: 80, X: 110 }, carbonara: 122, fzbroc: 100 },
```

Leave the `paprika` item. Nothing buys it after this.

- [ ] **Step 4: Macros**

In `macros.js`, delete the `"franks"` panel and the `"cheeseslice"` panel. Add:

```js
  "carbonara": {
    "woolies": {
      "k": 71,
      "p": 1.4,
      "c": 6.1,
      "f": 4.5,
      "per": "100g",
      "src": "label",
      "product": "Leggo's Creamy Carbonara Pasta Sauce 490g",
      "id": "6038784",
      "checked": "2026-11-29",
      "note": "Woolworths product page (structured NIP). 297 kJ per 100g, so 71.0 kcal. Sodium 348mg. Label serve 122g (4 in a 490g jar): 87 kcal, 1.7g P, 7.4g C, 5.5g F. as sold"
    },
    "coles": {
      "k": 71.7,
      "p": 1.4,
      "c": 6.7,
      "f": 4.3,
      "per": "100g",
      "src": "label",
      "product": "Leggos Carbonara Pasta Sauce Jar 540g",
      "id": "1825331",
      "checked": "2026-11-29",
      "note": "Coles page data, per 100g column: 300 kJ, sodium 355mg. The page says 4 servings per 540g jar (135g) while its servingSize field says 100g; the per 100g column is the one stored. Not the same jar as Woolworths. as sold"
    }
  },
```

- [ ] **Step 5: Meal**

Replace the `buffalomac` object in `meals.js` with:

```js
    {
      id: "buffalomac", name: "Chicken fettuccine carbonara", slots: ["main"], cuisine: "Italian", mins: 6, prep: "quick", batch: ["chicken"],
      core: "150g cooked chicken breast (Sunday batch)",
      t: {
        L: { cost: 5.06, what: "Small serve of fettuccine" },
        S: { cost: 5.54, what: "Fettuccine" },
        X: { cost: 6.01, what: "Big serve of fettuccine" },
      },
      extras: ["Salt for the pasta water"],
      steps: [
        "Boil the kettle, pour it into a saucepan with a pinch of salt and bring it back to the boil on high. Microwave the broccoli, covered, for 3 min.",
        "Cook the fettuccine for 2 min, then drain it.",
        "Warm the carbonara sauce with the torn Sunday chicken until hot, then toss it through the fettuccine and broccoli.",
      ],
      note: "A jar of carbonara replaces the cheese sauce: pour it in and heat. Nothing to melt. One 490g jar is four pours, and this dinner is on the plan three times a week.",
    },
```

Costs are the two stores averaged, then rounded to cents. Standard is `mealCost` at each store ($5.32 Coles, $5.75 Woolworths) averaged to $5.54. Light and Loaded move only the fettuccine (50 g and 110 g) and come out $5.06 and $6.01.

- [ ] **Step 6: Rules note**

In `.cursor/rules/meals.mdc`, replace `like YES-style buffalo chicken mac and schnitzel` with `like the YES-style chicken schnitzel`.

On the label-facts line, after the deli-schnitzel sentence, add: `Leggo's Creamy Carbonara (6038784) is 297 kJ per 100 g; a pour is 122 g. Coles stocks a 540 g Leggo's carbonara jar (1825331) instead of the 490 g one.`

- [ ] **Step 7: Run the suite**

Run: `node --test "apps/android/app/src/test/js/*.test.js"`

Expected: all pass. `meal-rules.test.js` covers the kcal-versus-macros check, the 45 g protein minimum, three steps, and no gram amounts in the steps. Loaded at 695.4 kcal is under the 750 guideline and must still pass.

- [ ] **Step 8: Commit**

```bash
git add apps/android/app/src/main/assets/weekday_fuel/catalogue.js apps/android/app/src/main/assets/weekday_fuel/macros.js apps/android/app/src/main/assets/weekday_fuel/meals.js apps/android/app/src/test/js/catalogue-data.test.js apps/android/app/src/test/js/meal-macros.test.js .cursor/rules/meals.mdc
git commit -m "Carbonara jar replaces the buffalo mac cheese sauce"
```

Do not stage anything else. Do not bump the version.
