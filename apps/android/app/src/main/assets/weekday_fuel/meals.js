/* Evan's meals and batch-prep recipes. Pure data. The rules every meal follows: .cursor/rules/meals.mdc and test/js/meal-rules.test.js. Ingredient amounts per portion live in catalogue.js AMOUNTS. */
(function (root) {
  "use strict";
  /* cost=AUD per serve. Macros computed at runtime from AMOUNTS × panels. */
  var RICE_REST = { tiers: "LS", text: "Fridge the rest of the rice pouch for another rice meal within 2 days" };
  var MEALS = [
    {
      id: "toasty", name: "Loaded ham & cheese toasty", slots: ["breakfast"], cuisine: "Aussie", mins: 6, prep: "quick",
      core: "100g shaved ham",
      t: {
        L: { cost: 4.69, what: "2 wholemeal slices, 1 light cheese slice" },
        S: { cost: 5.07, what: "2 cheese slices + thin butter outside" },
        X: { cost: 5, what: "Thick sourdough, 2 cheese slices, butter" },
      },
      extras: [],
      steps: [
        "Heat a sandwich press, or a frying pan on medium.",
        "Layer the ham, cheese, spinach and halved tomatoes between the bread.",
        "Butter or spray the outsides.",
        "Press 3–4 min, or fry 2 min each side, until golden and the cheese melts.",
      ],
    },
    {
      id: "eggmuffin", name: "Egg & ham breakfast muffins", slots: ["breakfast"], cuisine: "Café", mins: 7, prep: "quick",
      core: "3 eggs + 50g ham",
      t: {
        L: { cost: 4.67, what: "1 English muffin, no cheese" },
        S: { cost: 6.09, what: "2 muffins + 20 g light cheese" },
        X: { cost: 6.49, what: "2 muffins, 40 g cheese, 5 g butter" },
      },
      extras: [],
      steps: [
        "Heat a non-stick pan on medium with oil spray. Crack in the eggs and fry 3 min (break the yolks if you like them firm).",
        "Toast the muffins while the eggs cook, and butter them on Loaded.",
        "Warm the ham in the pan for the last 30 sec.",
        "Stack muffin, cheese (if your portion has it), ham, spinach and egg. Add sauce to taste.",
      ],
    },
    {
      id: "yogbowl", name: "Greek yoghurt berry bowl", slots: ["breakfast", "snack"], cuisine: "No-cook", mins: 2, prep: "assemble",
      core: "250g high-protein plain Greek yoghurt",
      t: {
        L: { cost: 3.94, what: "Yoghurt, 100g frozen berries, 7 g honey (1 tsp)" },
        S: { cost: 4.26, what: "+ 40 g muesli" },
        X: { cost: 4.64, what: "+ 60 g muesli + 16 g peanut butter (1 tbsp)" },
      },
      extras: [],
      steps: [
        "Microwave the berries in the bowl for 40 sec until jammy, or thaw them in the fridge overnight.",
        "Spoon the yoghurt over or alongside.",
        "Drizzle the honey, then add the muesli and peanut butter if your portion has them.",
      ],
    },
    {
      id: "brekwrap", name: "Scrambled egg breakfast wrap", slots: ["breakfast"], cuisine: "Mexican", mins: 6, prep: "quick",
      core: "3 eggs + 50g ham",
      t: {
        L: { cost: 4.83, what: "1 protein wrap, salsa, spinach" },
        S: { cost: 5.13, what: "+ 20g light grated cheese" },
        X: { cost: 6.21, what: "2 wraps, 30g cheese" },
      },
      extras: ["Salt and pepper"],
      steps: [
        "Whisk the eggs with salt and pepper.",
        "Heat a non-stick pan on medium with oil spray. Scramble the eggs for 2 min, stirring, until just set.",
        "Fold in the torn ham and the spinach for the last 30 sec.",
        "Warm the wraps for 15 sec in the microwave. Fill with the eggs, salsa and cheese (if your portion has it), and roll.",
      ],
    },
    {
      id: "tenderwrap", name: "Chicken tender wraps", slots: ["main"], cuisine: "Your go-to", mins: 5, prep: "assemble", batch: ["chicken"],
      core: "150g cooked chicken breast (Sunday batch)",
      t: {
        L: { cost: 5.75, what: "1 protein wrap, 20g light cheese" },
        S: { cost: 7.4, what: "2 wraps, 30g light cheese" },
        X: { cost: 8.1, what: "2 wraps, 50g cheese, light mayo" },
      },
      extras: [],
      steps: [
        "Take a portion of Sunday chicken and slice it.",
        "Warm it for 60–90 sec in the microwave, or 2 min in a hot pan for colour.",
        "Warm the wraps for 15 sec. Load them with the chicken, cheese, sliced cucumber, halved tomatoes, spinach and salsa (and the mayo on Loaded).",
        "Roll them up. Optional: 2 min in the sandwich press.",
      ],
      note: "Crumbed frozen tenders instead of plain chicken add roughly 150 kcal per serve. Deli BBQ chicken adds about $1.70 a serve.",
    },
    {
      id: "burritobowl", name: "Chicken burrito bowl", slots: ["main"], cuisine: "Mexican", mins: 5, prep: "assemble", batch: ["chicken"],
      core: "150g cooked chicken breast (Sunday batch)",
      t: {
        L: { cost: 5.96, what: "⅓ rice pouch, no cheese" },
        S: { cost: 6.79, what: "½ pouch + 30g light cheese" },
        X: { cost: 8.61, what: "¾ pouch, cheese, ½ avocado" },
      },
      extras: ["Splash of water", RICE_REST],
      steps: [
        "Toss a portion of Sunday chicken with the taco seasoning and a splash of water. Microwave for 90 sec.",
        "Microwave the rice pouch for 90 sec and the drained corn for 2 min.",
        "Dice the capsicum.",
        "Bowl it: rice, chicken, corn, capsicum, salsa and a dollop of yoghurt as sour cream, then the cheese and avocado if your portion has them.",
      ],
    },
    {
      id: "teriyaki", name: "Teriyaki chicken rice bowl", slots: ["main"], cuisine: "Japanese", mins: 5, prep: "assemble", batch: ["chicken"],
      core: "150g cooked chicken breast (Sunday batch)",
      t: {
        L: { cost: 5.07, what: "⅓ rice pouch, microwave veg" },
        S: { cost: 5.5, what: "½ pouch + sesame seeds" },
        X: { cost: 6.35, what: "¾ pouch + Kewpie drizzle" },
      },
      extras: [RICE_REST],
      steps: [
        "Tip the frozen stir-fry veg into a microwave-safe bowl. Cover and microwave on high for 3 min.",
        "Slice a portion of Sunday chicken and add it to the veg with the teriyaki. Stir, cover and microwave for 90 sec until hot and glossy.",
        "Microwave the rice pouch for 90 sec.",
        "Serve the chicken and veg over the rice, topped with sesame seeds and Kewpie if your portion has them.",
      ],
    },
    {
      id: "carbonara", name: "Chicken fettuccine carbonara", slots: ["main"], cuisine: "Italian", mins: 6, prep: "quick", batch: ["chicken"],
      core: "150g cooked chicken breast (Sunday batch)",
      t: {
        L: { cost: 5.16, what: "Small serve of fettuccine" },
        S: { cost: 5.64, what: "Fettuccine" },
        X: { cost: 6.11, what: "Big serve of fettuccine" },
      },
      extras: ["Salt for the pasta water"],
      steps: [
        "Boil the kettle, pour it into a saucepan with a pinch of salt and bring it back to the boil on high. Microwave the broccoli, covered, for 3 min.",
        "Cook the fettuccine for 2 min, then drain it.",
        "Warm the carbonara sauce with the torn Sunday chicken until hot, then toss it through the fettuccine and broccoli.",
      ],
      note: "A jar of carbonara replaces the cheese sauce: pour it in and heat. Nothing to melt. One 490g jar is four pours, and this dinner is on the plan three times a week.",
    },
    {
      id: "schnitzel", name: "Chicken schnitzel, chips & peas", slots: ["main"], cuisine: "Pub classic", mins: 5, prep: "cook", remake: "YES-style chicken schnitzel",
      core: "1 crumbed chicken schnitzel",
      t: {
        L: { cost: 4.15, what: "A few chips, no gravy" },
        S: { cost: 7.08, what: "Chips, gravy and ham" },
        X: { cost: 7.56, what: "A big pile of chips, gravy and ham" },
      },
      extras: ["Salt and pepper"],
      steps: [
        "Heat the oven to 220 °C and the air fryer to 180 °C.",
        "Spray the schnitzel with oil and air-fry it, turning halfway, until golden and piping hot in the middle: about 15 min from the fridge, 20 min from frozen (check the pack directions).",
        "Spread the frozen chips in one layer on a tray. Bake until golden, turning once, about 20 min (check the pack).",
        "Microwave the peas, covered, for 2–3 min. On Standard and Loaded, warm the ham and whisk the gravy powder with boiling water from the kettle.",
      ],
      note: "About 20 min start to finish, 5 of them hands-on. The chips are already cooked in canola. Coles uses the Simply straight-cut bag because Elsternwick does not deliver the McCain Healthy Choice bag. A Coles schnitzel is about 150g and less meaty than the Woolworths 175g fillet, so Standard and Loaded add ham. Freeze any schnitzels you won't cook within 2 days.",
    },
    {
      id: "koreanbeef", name: "Korean beef mince bowl", slots: ["main"], cuisine: "Korean", mins: 10, prep: "quick",
      core: "200g lean beef mince",
      t: {
        L: { cost: 7.1, what: "⅓ rice pouch, less honey" },
        S: { cost: 8.15, what: "+ fried egg on top" },
        X: { cost: 8.71, what: "¾ pouch + fried egg" },
      },
      extras: [RICE_REST],
      steps: [
        "Brown the mince in a hot pan for 5 min, breaking it up.",
        "Add the garlic and ginger paste, soy, honey and sesame oil. Cook for 2 min until glossy.",
        "Microwave the rice pouch for 90 sec and the broccoli for 3 min.",
        "On Standard or Loaded, fry the egg in oil spray for 2–3 min. Serve the beef over the rice with the broccoli (and the egg).",
      ],
      note: "4-star mince is cheaper and adds about 60 kcal.",
    },
    {
      id: "bolognese", name: "Sunday bolognese with fresh fettuccine", slots: ["main"], cuisine: "Italian", mins: 5, prep: "assemble", batch: ["bolo"],
      core: "1 tub Sunday bolognese sauce (200g raw lean beef mince)",
      t: {
        L: { cost: 7.15, what: "Small serve of fettuccine, no parmesan" },
        S: { cost: 8.01, what: "Fettuccine + 10g parmesan" },
        X: { cost: 8.95, what: "Big serve, 20g parmesan, olive oil" },
      },
      extras: ["Salt for the pasta water"],
      steps: [
        "Boil the kettle, pour it into a saucepan with a pinch of salt and bring it back to the boil on high.",
        "Meanwhile microwave a tub of Sunday bolognese sauce, covered, for 3–4 min from the fridge (6–8 min from frozen), stirring halfway.",
        "Drop the fettuccine into the boiling water, loosen it with tongs and cook for 2 min. Drain, keeping a splash of the water.",
        "Toss the pasta through the sauce with the splash of water (and the olive oil on Loaded). Finish with the parmesan if your portion has it.",
      ],
      note: "Bag up the rest of the fettuccine pack in single portions and freeze it; it cooks from frozen in 3 min.",
    },
    {
      id: "redcurry", name: "Thai red curry chicken", slots: ["main"], cuisine: "Thai", mins: 6, prep: "assemble", batch: ["chicken"],
      core: "150g cooked chicken breast (Sunday batch)",
      t: {
        L: { cost: 5.71, what: "⅓ rice pouch" },
        S: { cost: 6.08, what: "½ rice pouch" },
        X: { cost: 7.09, what: "¾ pouch, extra coconut milk" },
      },
      extras: ["Water, the same amount as the coconut milk", RICE_REST],
      steps: [
        "In a large microwave-safe bowl, stir the curry paste into the coconut milk and the same amount of water until smooth.",
        "Add the frozen veg. Cover loosely and microwave on high for 4 min, stirring halfway.",
        "Stir in a portion of Sunday chicken, sliced, and microwave for 2 min more until piping hot.",
        "Microwave the rice pouch for 90 sec. Add a splash of fish sauce to the curry and serve it over the rice.",
      ],
      note: "Ayam Light is still fairly rich (about 170 kcal per 100mL), so it's stretched with water. Freeze the rest of the can in an ice-cube tray.",
    },
    {
      id: "friedrice", name: "No-chop chicken fried rice", slots: ["main"], cuisine: "Chinese", mins: 8, prep: "quick", batch: ["chicken"],
      core: "120g cooked chicken breast + 2 eggs",
      t: {
        L: { cost: 4.89, what: "⅓ rice pouch, no corn, spray oil" },
        S: { cost: 5.75, what: "½ pouch + sesame oil" },
        X: { cost: 6.35, what: "¾ pouch, 2 tsp oil + sesame oil" },
      },
      extras: [RICE_REST],
      steps: [
        "Heat a large frying pan or wok on high with the oil. Scramble the eggs for 1 min and push them to the side.",
        "Add the frozen peas, and the drained corn if your portion has it, for 2 min.",
        "Add the rice straight from the pouch and a portion of Sunday chicken, torn up. Break the rice up as it heats.",
        "Add the soy, the oyster sauce and (on Standard and Loaded) the sesame oil. Toss on high for 2 min.",
      ],
    },
    {
      id: "snackplate", name: "Egg & salad snack plate", slots: ["snack"], cuisine: "No-cook", mins: 1, prep: "assemble", batch: ["eggs"],
      core: "2 hard-boiled eggs",
      t: {
        L: { cost: 2.45, what: "Eggs, cucumber, cherry tomatoes" },
        S: { cost: 2.95, what: "+ 1 light cheese slice" },
        X: { cost: 3.75, what: "3 eggs + cheese" },
      },
      extras: ["Salt and pepper"],
      steps: [
        "Peel the boiled eggs from your batch and halve them.",
        "Slice the cucumber and halve the tomatoes.",
        "Plate it all up with the cheese if your portion has it, and season.",
      ],
    },
  ];

  /* Cooked early in the week and reused. item = the catalogue item it's made from; ratio = cooked weight per raw weight. */
  var BATCHES = [
    {
      id: "chicken", name: "Sunday chicken", item: "breast", ratio: 0.75, as: "Sunday chicken, cooked", with: ["paprika"],
      uses: { paprika: 1 },
      makes: "200g raw breast per 150g tub; cook all the breast you bought (one tray takes up to about 1.5kg)",
      keeps: "3–4 days in the fridge. Freeze the Thursday and Friday portions after cooking and thaw them overnight",
      steps: [
        "Heat the oven to 200 °C and line a tray with baking paper.",
        "Lay out 1kg of chicken breast, spray with oil and season with salt, pepper and paprika or garlic powder.",
        "Bake for 20–25 min until the thickest part is cooked through (no pink, juices run clear).",
        "Rest for 10 min, cool, then slice and split into 5 containers of about 150g.",
        "Fridge three and freeze two.",
      ],
    },
    {
      id: "bolo", name: "Sunday bolognese sauce", item: "mince", ratio: 0.75, line: "1 tub", as: "Sunday bolognese sauce", with: ["passata", "fzmix", "garlic"],
      makes: "5 tubs of about 450g from 1kg mince, two 700g jars of passata, 500g frozen carrots, peas & corn and 25g garlic paste",
      keeps: "3 days in the fridge or 3 months in the freezer. Thaw a tub overnight in the fridge, or microwave it from frozen",
      steps: [
        "Heat your biggest pot or a deep frying pan on high. Brown all the mince you bought for bolognese (1kg makes 5 tubs) for 8–10 min, breaking it up.",
        "Stir in the garlic paste (5g per tub) and 1 tbsp dried Italian herbs for 1 min.",
        "Add the frozen carrots, peas & corn (100g per tub) and the passata (280g per tub; swirl a splash of water round the jars). Bring to a simmer.",
        "Simmer with the lid ajar on low for 20 min, stirring now and then. Season with salt and pepper.",
        "Cool for 20 min, then split into tubs of about 450g. Fridge the next 2 days' tubs and freeze the rest.",
      ],
    },
    {
      id: "eggs", name: "Boiled eggs", item: "eggs", ratio: 1, as: "hard-boiled, from your batch",
      makes: "6 hard-boiled eggs",
      keeps: "up to 5 days in the fridge, unpeeled",
      steps: [
        "Bring a saucepan of water to the boil.",
        "Lower in 6 eggs and boil for 9 min.",
        "Move them to cold water for 5 min, then keep them in the fridge unpeeled.",
      ],
    },
  ];

  var api = { MEALS: MEALS, BATCHES: BATCHES };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.WeekdayFuelMeals = api;
})(this);