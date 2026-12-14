/* Coles and Woolworths products for every Shop item, and the shopping maths. Pure: no DOM, no storage. */
(function (root) {
  "use strict";
  /* Slack (in the item's unit) for approximate pack weights when an item has packs. */
  var PACK_SLACK = 50;

  /* Old products no longer in ITEMS; keys are Coles ids / Woolworths stockcodes as strings. */
  var RETIRED = {
    coles: {
      "1476946": { name: "The Deli Shaved Leg Ham 250g", url: "https://www.coles.com.au/product/the-deli-shaved-leg-ham-250g-1476946" },
      "4854391": { name: "Sunrice Microwave Long Grain Rice Pouch 250g", url: "https://www.coles.com.au/product/sunrice-microwave-long-grain-rice-pouch-250g-4854391" },
      "5442709": { name: "McCain Healthy Choice Potato Chips Straight Cut 1kg", url: "https://www.coles.com.au/product/mccain-healthy-choice-potato-chips-straight-cut-1kg-5442709" },
      "1809867": { name: "Coles Simply Pure Honey Squeeze 400g", url: "https://www.coles.com.au/product/coles-simply-pure-honey-squeeze-400g-1809867" },
      "2263328": { name: "Coles RSPCA Approved Chicken Thigh Fillets Large Pack approx. 1.2kg", url: "https://www.coles.com.au/product/coles-rspca-approved-chicken-thigh-fillets-large-pack-approx.-1.2kg-2263328" },
      "2263317": { name: "Coles RSPCA Chicken Thigh Fillets Small Pack approx. 700g", url: "https://www.coles.com.au/product/coles-rspca-chicken-thigh-fillets-small-pack-approx.-700g-2263317" },
      "206196": { name: "San Remo Spaghetti No 5 500g", url: "https://www.coles.com.au/product/san-remo-spaghetti-no-5-500g-206196" },
      "3329137": { name: "Coles Durum Wheat Pasta Macaroni 500g", url: "https://www.coles.com.au/product/coles-durum-wheat-pasta-macaroni-500g-3329137" },
      "4324875": { name: "Coles Australian Panko Crumb 220g", url: "https://www.coles.com.au/product/coles-australian-panko-crumb-220g-4324875" },
      "8145335": { name: "Coles Cheese Shredded Tasty 700g", url: "https://www.coles.com.au/product/coles-cheese-shredded-tasty-700g-8145335" },
      "1708600": { name: "Coles Simply Sandwich Slices 24 Pack 500g", url: "https://www.coles.com.au/product/coles-simply-sandwich-slices-24-pack-500g-1708600" },
      "1957139": { name: "Frank's Redhot Original Sauce 148mL", url: "https://www.coles.com.au/product/frank's-redhot-original-sauce-148ml-1957139" },
      "1206748": { name: "Coles Potatoes Washed 2kg", url: "https://www.coles.com.au/product/coles-potatoes-washed-2kg-1206748" },
      "2488485": { name: "Coles Baby Washed Potatoes 1Kg", url: "https://www.coles.com.au/product/coles-baby-washed-potatoes-1kg-2488485" },
      "3964510": { name: "Nestle Carnation Light & Creamy Evaporated Milk 340mL", url: "https://www.coles.com.au/product/nestle-carnation-light-and-creamy-evaporated-milk-340ml-3964510" },
    },
    woolies: {
      "6078660": { name: "Woolworths RSPCA Approved Chicken Thigh Fillets 550g", url: "https://www.woolworths.com.au/shop/productdetails/6078660/woolworths-rspca-approved-chicken-thigh-fillets" },
      "727622": { name: "Woolworths RSPCA Approved Chicken Thigh Fillets Skinless 1.2kg - 1.8kg", url: "https://www.woolworths.com.au/shop/productdetails/727622/woolworths-rspca-approved-chicken-thigh-fillets-skinless" },
      "43974": { name: "San Remo Spaghetti Pasta No 5 500g", url: "https://www.woolworths.com.au/shop/productdetails/43974/san-remo-spaghetti-pasta-no-5" },
      "130110": { name: "Woolworths Italian Style Crumb Chicken Fillets 350g", url: "https://www.woolworths.com.au/shop/productdetails/130110/woolworths-italian-style-crumb-chicken-fillets" },
      "130108": { name: "Woolworths Chicken Breast Fillets Garlic & Crumb 350g", url: "https://www.woolworths.com.au/shop/productdetails/130108/woolworths-chicken-breast-fillets-garlic-crumb" },
      "44025": { name: "San Remo Macaroni Pasta No 38 500g", url: "https://www.woolworths.com.au/shop/productdetails/44025/san-remo-macaroni-pasta-no-38" },
      "83295": { name: "Woolworths Panko Bread Crumbs 220g", url: "https://www.woolworths.com.au/shop/productdetails/83295/woolworths-panko-bread-crumbs" },
      "729026": { name: "Woolworths Tasty Shredded Cheese 500g", url: "https://www.woolworths.com.au/shop/productdetails/729026/woolworths-tasty-shredded-cheese" },
      "791364": { name: "Kraft Singles Original 432g", url: "https://www.woolworths.com.au/shop/productdetails/791364/kraft-singles-original-original" },
      "759137": { name: "Frank's RedHot Original Cayenne Pepper Hot Sauce 148mL", url: "https://www.woolworths.com.au/shop/productdetails/759137/frank-s-redhot-original-cayenne-pepper-hot-sauce" },
      "262783": { name: "Woolworths Washed Potatoes Bag 2kg", url: "https://www.woolworths.com.au/shop/productdetails/262783/woolworths-washed-potatoes-bag" },
      "385085": { name: "Woolworths White Washed Baby Potatoes Bag 1kg", url: "https://www.woolworths.com.au/shop/productdetails/385085/woolworths-white-washed-baby-potatoes-bag" },
      "151917": { name: "Nestle Carnation Light & Creamy Evaporated Milk 340mL", url: "https://www.woolworths.com.au/shop/productdetails/151917/nestle-carnation-light-creamy-evaporated-milk" },
    },
  };

  /* From docs/catalogue-research.md (approved 2026-10-15). */
  var ITEMS = [
    {
      id: "dare", sec: 0, name: "Dare Protein iced coffee", short: "Dare", unit: "bottles", unitSize: 500, note: "Coles had it on special at $3.30 on 2026-10-15. Bulk-buy at half price; keeps unopened at room temperature", same: true,
      coles: { name: "Dare Protein No Sugar Added Iced Coffee Double Espresso 500mL", url: "https://www.coles.com.au/product/dare-protein-no-sugar-added-iced-coffee-double-espresso-500ml-8991361", size: 1, price: 4.65, checked: "2026-10-15" },
      woolies: { name: "Dare Iced Double Espresso Protein No Added Sugar 500mL", url: "https://www.woolworths.com.au/shop/productdetails/72280/dare-iced-double-espresso-protein-no-added-sugar", stockcode: 72280, size: 1, price: 4.65, checked: "2026-10-15" },
      swaps: [
        { id: "dare-mocha", short: "Dare Mocha", name: "Dare Protein Mocha 500mL", serves: 1, serveMl: 500,
          woolies: { name: "Dare Protein Mocha Iced Coffee 500mL", url: "https://www.woolworths.com.au/shop/productdetails/6074551", stockcode: 6074551, size: 1, price: 4.65, checked: "2026-10-19" },
          coles: { name: "Dare Protein Mocha Flavoured Milk 500mL", url: "https://www.coles.com.au/product/dare-protein-mocha-flavoured-milk-500ml-1608570", size: 1, price: 4.65, checked: "2026-10-19" } },
        { id: "pauls-dec", short: "Pauls", name: "Pauls Plus+ Protein Double Espresso Caramel 400mL", serves: 1, serveMl: 400,
          woolies: { name: "Pauls Plus+ Protein Flavoured Milk Double Espresso Caramel 400mL", url: "https://www.woolworths.com.au/shop/productdetails/6049883", stockcode: 6049883, size: 1, price: 4.5, checked: "2026-10-19" },
          coles: { name: "Pauls Plus+ Protein Double Espresso Caramel Milk 400mL", url: "https://www.coles.com.au/product/pauls-plus-protein-double-espresso-caramel-milk-400ml-1439928", size: 1, price: 4.6, checked: "2026-10-19" } },
        { id: "rokeby-de", short: "Rokeby", name: "Rokeby Protein Smoothie Double Espresso 425mL", serves: 1, serveMl: 425,
          woolies: { name: "Rokeby Protein Smoothie Double Espresso 425mL", url: "https://www.woolworths.com.au/shop/productdetails/771267", stockcode: 771267, size: 1, price: 5, checked: "2026-10-19" },
          coles: { name: "Rokeby Protein Smoothie Double Espresso 425mL", url: "https://www.coles.com.au/product/rokeby-protein-smoothie-double-espresso-425ml-6258498", size: 1, price: 5, checked: "2026-10-19" } },
        { id: "oak-sc", short: "Oak", name: "Oak Plus Protein Salted Caramel 500mL", serves: 1, serveMl: 500,
          woolies: { name: "Oak Plus Protein Salted Caramel Flavoured Milk 500mL", url: "https://www.woolworths.com.au/shop/productdetails/6048422", stockcode: 6048422, size: 1, price: 4.6, checked: "2026-10-19" },
          coles: { name: "Oak Plus Protein Salted Caramel No Added Sugar Milk 500mL", url: "https://www.coles.com.au/product/oak-plus-protein-salted-caramel-no-added-sugar-milk-500ml-1043778", size: 1, price: 4.6, checked: "2026-10-19" } },
        { id: "icebreak", short: "Ice Break", name: "Ice Break Strong Espresso + Protein 500mL", serves: 1, serveMl: 500,
          coles: { name: "Ice Break Iced Coffee Strong Espresso + Protein 500mL", url: "https://www.coles.com.au/product/ice-break-iced-coffee-strong-espresso-protein-500ml-7850783", size: 1, price: 3.95, checked: "2026-10-19" } },
        { id: "dare-750", short: "Dare 45g", todayOnly: true, name: "Dare Protein Double Espresso No Sugar Added 750mL", serves: 1, serveMl: 750,
          woolies: { name: "Dare Protein Double Espresso Iced Coffee No Sugar Added 750mL", url: "https://www.woolworths.com.au/shop/productdetails/6020777/dare-protein-double-espresso-iced-coffee-no-sugar-added", stockcode: 6020777, size: 1, price: 5.8, checked: "2026-10-21" },
          coles: { name: "Dare Protein No Sugar Added Iced Coffee Double Espresso 750mL", url: "https://www.coles.com.au/product/dare-protein-no-sugar-added-iced-coffee-double-espresso-750ml-1045886", size: 1, price: 5.8, checked: "2026-10-21" } },
      ],
    },
    {
      id: "grenade", sec: 0, name: "Grenade bar", short: "Grenade", unit: "bars", unitSize: 60, note: "Same bar; Woolworths leaves \"Chocolate Chip\" out of the name. Half price is $2.50, so buy 10+ then", same: true,
      coles: { name: "Grenade Chocolate Chip Salted Caramel Protein Bar 60g", url: "https://www.coles.com.au/product/grenade-chocolate-chip-salted-caramel-protein-bar-60g-9968707", size: 1, price: 5, checked: "2026-10-15" },
      woolies: { name: "Grenade Salted Caramel Protein Bar 60g", url: "https://www.woolworths.com.au/shop/productdetails/6027807/grenade-salted-caramel-protein-bar", stockcode: 6027807, size: 1, price: 5, checked: "2026-10-15" },
      swaps: [
        { id: "gr-oreo", short: "Oreo", name: "Grenade Oreo 60g", serves: 1, serveG: 60,
          woolies: { name: "Grenade Oreo Milk Chocolate Protein Bar 60g", url: "https://www.woolworths.com.au/shop/productdetails/286090", stockcode: 286090, size: 1, price: 5, checked: "2026-10-19" },
          coles: { name: "Grenade Oreo Milk Chocolate Protein Bar 60g", url: "https://www.coles.com.au/product/grenade-oreo-milk-chocolate-protein-bar-60g-6509780", size: 1, price: 5, checked: "2026-10-19" } },
        { id: "gr-white-oreo", short: "W Oreo", name: "Grenade White Oreo 60g", serves: 1, serveG: 60,
          woolies: { name: "Grenade Protein Bar White Oreo 60g", url: "https://www.woolworths.com.au/shop/productdetails/6028961", stockcode: 6028961, size: 1, price: 5, checked: "2026-10-19" },
          coles: { name: "Grenade Oreo White Chocolate Protein Bar 60g", url: "https://www.coles.com.au/product/grenade-oreo-white-chocolate-protein-bar-60g-9968718", size: 1, price: 5, checked: "2026-10-19" } },
        { id: "gr-cookie", short: "Cookie", name: "Grenade Choc Chip Cookie Dough 60g", serves: 1, serveG: 60, hidden: true,
          woolies: { name: "Grenade High Protein Low Sugar Bar Choc Chip Cookie Dough 60g", url: "https://www.woolworths.com.au/shop/productdetails/6043930", stockcode: 6043930, size: 1, price: 5, checked: "2026-10-19" } },
        { id: "mu-vancar", short: "Musashi VC", name: "Musashi Protein Crisp Vanilla Caramel 60g", serves: 1, serveG: 60,
          woolies: { name: "Musashi Crisp Protein Bar Vanilla Caramel 60g", url: "https://www.woolworths.com.au/shop/productdetails/153264", stockcode: 153264, size: 1, price: 4.9, checked: "2026-10-19" },
          coles: { name: "Musashi Protein Crisp Bar Vanilla Caramel 60g", url: "https://www.coles.com.au/product/musashi-protein-crisp-bar-vanilla-caramel-60g-4292429", size: 1, price: 4.9, checked: "2026-10-19" } },
        { id: "mu-wcsc", short: "Musashi WC", name: "Musashi Protein Crisp White Choc Salted Caramel 60g", serves: 1, serveG: 60,
          woolies: { name: "Musashi Protein Crisp Bar White Choc Salted Caramel 60g", url: "https://www.woolworths.com.au/shop/productdetails/6014680", stockcode: 6014680, size: 1, price: 4.9, checked: "2026-10-19" },
          coles: { name: "Musashi Protein Crisp Bar White Choc Salted Caramel 60g", url: "https://www.coles.com.au/product/musashi-protein-crisp-bar-white-choc-salted-caramel-60g-9958500", size: 1, price: 4.9, checked: "2026-10-19" } },
        { id: "mu-cc", short: "Musashi CC", name: "Musashi Protein Crisp White Choc Cookies & Cream 60g", serves: 1, serveG: 60,
          woolies: { name: "Musashi Protein Crisp Bar White Choc Cookies & Cream 60g", url: "https://www.woolworths.com.au/shop/productdetails/555158", stockcode: 555158, size: 1, price: 4.9, checked: "2026-10-19" },
          coles: { name: "Musashi Protein Crisp Bar White Chocolate Cookies and Cream 60g", url: "https://www.coles.com.au/product/musashi-protein-crisp-bar-white-chocolate-cookies-and-cream-60g-7875897", size: 1, price: 4.9, checked: "2026-10-19" } },
        { id: "bsc-cc", short: "BSc CC", name: "BSc High Protein Low Carb Cookies & Cream 60g", serves: 1, serveG: 60,
          coles: { name: "BSc High Protein Low Carb Bar Cookies & Cream 60g", url: "https://www.coles.com.au/product/bsc-high-protein-low-carb-bar-cookies-and-cream-60g-3125148", size: 1, price: 5, checked: "2026-10-19" } },
      ],
    },
    {
      id: "breast", sec: 1, keeps: 3, name: "Chicken breast fillets", unit: "g", note: "Woolworths buys 650g packs, or the 1.5–2.2kg tray when it's cheaper for the week (charged at 2.2kg, the difference refunded)", same: false, approx: true,
      coles: {
        name: "Coles RSPCA Approved Chicken Breast Fillets Large Pack approx. 1.4kg", url: "https://www.coles.com.au/product/coles-rspca-approved-chicken-breast-fillets-large-pack-approx.-1.4kg-2263179", size: 1400, price: 15.4, checked: "2026-10-15",
        packs: [{ name: "Coles RSPCA Approved Chicken Breast Fillets Small Pack approx. 600g", url: "https://www.coles.com.au/product/coles-rspca-approved-chicken-breast-fillets-small-pack-approx.-600g-2263168", size: 600, price: 8.7, checked: "2026-10-15" }],
      },
      woolies: {
        name: "Woolworths RSPCA Approved Chicken Breast Fillets 650g", url: "https://www.woolworths.com.au/shop/productdetails/6078624/woolworths-rspca-approved-chicken-breast-fillets", stockcode: 6078624, size: 650, price: 9.4, checked: "2026-10-15",
        packs: [{ name: "Woolworths RSPCA Approved Chicken Breast Fillet 1.5kg - 2.2kg", url: "https://www.woolworths.com.au/shop/productdetails/969723/woolworths-rspca-approved-chicken-breast-fillet", stockcode: 969723, size: 1500, sizeLabel: "1.5–2.2kg tray", price: 24.2, checked: "2026-10-18" }],
      },
    },
    {
      id: "mince", sec: 1, keeps: 3, name: "Extra lean beef mince", unit: "g", note: "Woolworths special (usually $10.00)", same: false,
      coles: { name: "Coles No Added Hormone Beef Extra Lean Mince 500g", url: "https://www.coles.com.au/product/coles-no-added-hormone-beef-extra-lean-mince-500g-8112799", size: 500, price: 9.8, checked: "2026-10-15" },
      woolies: { name: "Woolworths Heart Smart Extra Lean Beef Mince 500g", url: "https://www.woolworths.com.au/shop/productdetails/577860/woolworths-heart-smart-extra-lean-beef-mince", stockcode: 577860, size: 500, price: 9.8, checked: "2026-10-15" },
    },
    {
      id: "eggs", sec: 1, keeps: 28, name: "Free range eggs, 12 pack", short: "Eggs", unit: "eggs", unitSize: 52, note: "The old Woolworths link (582362) is unavailable; 6013278 replaces it", same: false,
      coles: {
        name: "Coles Free Range Eggs 12 Pack 700g", url: "https://www.coles.com.au/product/coles-free-range-eggs-12-pack-700g-9453478", size: 12, price: 6.9, checked: "2026-10-15",
        packs: [
          { name: "Sunny Queen Free Range X Large Eggs 6 Pack 350g", url: "https://www.coles.com.au/product/sunny-queen-free-range-x-large-eggs-6-pack-350g-5484210", size: 6, price: 5.2, checked: "2026-10-21" },
          { name: "Sunny Queen Free Range X-large Eggs 30 Pack 1.75kg", url: "https://www.coles.com.au/product/sunny-queen-free-range-x-large-eggs-30-pack-1.75kg-5341257", size: 30, price: 17, checked: "2026-10-21" },
        ],
      },
      woolies: {
        name: "Woolworths 12 Pack Extra Large Free Range Eggs 700g", url: "https://www.woolworths.com.au/shop/productdetails/6013278/woolworths-12-pack-extra-large-free-range-eggs", stockcode: 6013278, size: 12, price: 6.7, checked: "2026-10-15",
        packs: [{ name: "Woolworths 6 Pack Extra Large Free Range Eggs 350g", url: "https://www.woolworths.com.au/shop/productdetails/133245/woolworths-6-pack-extra-large-free-range-eggs", stockcode: 133245, size: 6, price: 4.9, checked: "2026-10-20" }],
      },
    },
    {
      id: "ham", sec: 1, keeps: 5, name: "Shaved ham", short: "Ham", unit: "g", note: "Don 200g pack. The Deli 250g pack is not delivered from Coles Elsternwick", same: false,
      coles: { name: "Don Leg Ham Shaved 200g", url: "https://www.coles.com.au/product/don-leg-ham-shaved-200g-6284567", size: 200, price: 5, checked: "2026-12-14" },
      woolies: { name: "D'Orsogna Ham Leg Triple Smoked 97% Fat Free Shaved From The Deli", url: "https://www.woolworths.com.au/shop/productdetails/175734/d-orsogna-ham-leg-triple-smoked-97-fat-free-shaved-from-the-deli", stockcode: 175734, perKg: true, size: 1, price: 28, checked: "2026-10-15" },
    },
    {
      id: "yog", sec: 1, keeps: 14, name: "Greek yoghurt, natural light", short: "Yoghurt", unit: "g", note: "Coles shows it as currently unavailable", same: true,
      coles: { name: "Chobani Greek Yogurt Natural Light 907g", url: "https://www.coles.com.au/product/chobani-greek-yogurt-natural-light-907g-1435100", size: 907, price: 8.8, checked: "2026-10-15" },
      woolies: {
        name: "Chobani Greek Yoghurt Natural Light Plain 907g", url: "https://www.woolworths.com.au/shop/productdetails/717518", stockcode: 717518, size: 907, price: 8.8, checked: "2026-10-15",
        packs: [{ name: "Chobani Greek Yoghurt Natural Light 500g", url: "https://www.woolworths.com.au/shop/productdetails/6093769/chobani-greek-yoghurt-natural-light", stockcode: 6093769, size: 500, price: 6.5, checked: "2026-10-20" }],
      },
    },
    {
      id: "cheese", sec: 1, keeps: 21, name: "Light tasty shredded cheese", short: "Cheese", unit: "g", note: "Keeps for weeks in the fridge", same: false,
      coles: { name: "Coles Cheese Shredded Tasty Light 700g", url: "https://www.coles.com.au/product/coles-cheese-shredded-tasty-light-700g-8145346", size: 700, price: 9.5, checked: "2026-10-20" },
      woolies: {
        name: "Woolworths Light Tasty Shredded Cheese 500g", url: "https://www.woolworths.com.au/shop/productdetails/729008/woolworths-light-tasty-shredded-cheese", stockcode: 729008, size: 500, price: 8.3, checked: "2026-10-15",
        packs: [{ name: "Woolworths Light Tasty Cheese Shredded 250g", url: "https://www.woolworths.com.au/shop/productdetails/728984/woolworths-light-tasty-cheese-shredded", stockcode: 728984, size: 250, price: 5, checked: "2026-10-20" }],
      },
    },
    {
      id: "wraps", sec: 1, keeps: 14, name: "Mission Carb Balance wraps", short: "Wrap", unit: "wraps", unitSize: 48, note: "Coles special $5.50 (usually $6.70). Woolworths special (usually $6.60). Freeze half", same: false,
      coles: { name: "Mission Carb Balance Wrap 6 Pack 288g", url: "https://www.coles.com.au/product/mission-carb-balance-wrap-6-pack-288g-8566038", size: 6, price: 5.5, checked: "2026-12-14" },
      woolies: { name: "Mission Carb Balance Original Wraps 6 pack", url: "https://www.woolworths.com.au/shop/productdetails/919345/mission-carb-balance-original-wraps", stockcode: 919345, size: 6, price: 5.6, checked: "2026-10-15" },
    },
    {
      id: "bread", sec: 1, keeps: 5, name: "Wholemeal sandwich loaf", short: "Bread", unit: "slices", unitSize: 42, note: "About 16 slices (42g each on the label). Freeze half. Helga's fallback uses its own label per slice", same: true,
      coles: {
        name: "Abbott's Bakery Farmhouse Wholemeal Bread 750g", url: "https://www.coles.com.au/product/abbott's-bakery-farmhouse-wholemeal-bread-750g-7226034", size: 16, price: 5.2, checked: "2026-10-15",
        fallback: { name: "Helga's Traditional Wholemeal Bread 750g", url: "https://www.coles.com.au/product/helga's-traditional-wholemeal-bread-750g-5969435", size: 16, price: 5.2, checked: "2026-10-21" },
      },
      woolies: {
        name: "Abbott's Bakery Farmhouse Wholemeal Bread Sandwich Slice Loaf 750g", url: "https://www.woolworths.com.au/shop/productdetails/331591/abbott-s-bakery-farmhouse-wholemeal-bread-sandwich-slice-loaf", stockcode: 331591, size: 16, price: 5.2, checked: "2026-10-15",
        fallback: { name: "Helga's Bread Traditional Wholemeal 750g", url: "https://www.woolworths.com.au/shop/productdetails/84129/helga-s-bread-traditional-wholemeal", stockcode: 84129, size: 16, price: 5.2, checked: "2026-10-21" },
      },
    },
    {
      id: "muffin", sec: 1, keeps: 5, name: "English muffins", short: "Muffin", unit: "muffins", unitSize: 67, note: "The old Woolworths link (6083082) is unavailable", same: true,
      coles: { name: "Tip Top Muffins English 6 pack (400g)", url: "https://www.coles.com.au/product/tip-top-muffins-english-400g-332394", size: 6, price: 6.6, checked: "2026-10-15" },
      woolies: { name: "Tip Top English Muffins Original 6 pack", url: "https://www.woolworths.com.au/shop/productdetails/46795/tip-top-english-muffins-original-bakery", stockcode: 46795, size: 6, price: 6.8, checked: "2026-10-15" },
    },
    {
      id: "spinach", sec: 1, keeps: 4, name: "Baby spinach", unit: "g", note: "The old link was the 280g bag", same: false,
      coles: {
        name: "Coles Baby Spinach 120g", url: "https://www.coles.com.au/product/coles-baby-spinach-120g-1499340", size: 120, price: 3, checked: "2026-10-20",
        packs: [{ name: "Coles Baby Spinach 60g", url: "https://www.coles.com.au/product/coles-baby-spinach-60g-1499486", size: 60, price: 2.2, checked: "2026-10-20" }],
      },
      woolies: {
        name: "Woolworths Baby Leaf Spinach 120g", url: "https://www.woolworths.com.au/shop/productdetails/524322/woolworths-baby-leaf-spinach", stockcode: 524322, size: 120, price: 3.3, checked: "2026-10-15",
        packs: [
          { name: "Woolworths Baby Leaf Spinach 60g", url: "https://www.woolworths.com.au/shop/productdetails/379515/woolworths-baby-leaf-spinach", stockcode: 379515, size: 60, price: 2.2, checked: "2026-10-20" },
          { name: "Woolworths Baby Leaf Spinach 280g", url: "https://www.woolworths.com.au/shop/productdetails/524336/woolworths-baby-leaf-spinach-spinach", stockcode: 524336, size: 280, price: 5, checked: "2026-10-20" },
        ],
      },
    },
    {
      id: "toms", sec: 1, keeps: 7, name: "Cherry tomatoes", unit: "g", note: "Coles shows the 250g punnet as currently unavailable", same: false,
      coles: { name: "Coles Cherry Tomatoes 250g", url: "https://www.coles.com.au/product/coles-cherry-tomatoes-250g-4834736", size: 250, price: 3, checked: "2026-10-20" },
      woolies: { name: "Woolworths Cherry Tomatoes Punnet 250g", url: "https://www.woolworths.com.au/shop/productdetails/149620/woolworths-cherry-tomatoes-punnet", stockcode: 149620, size: 250, price: 3.5, checked: "2026-10-15" },
    },
    {
      id: "cucumber", sec: 1, keeps: 7, name: "Lebanese cucumber", unit: "g", note: "Shop buys whole cucumbers (~160 g each); recipes weigh trimmed grams", same: false, approx: true,
      coles: { name: "Coles Lebanese Cucumbers, each (approx. 160g)", url: "https://www.coles.com.au/product/coles-lebanese-cucumbers-approx.-160g-4575208", size: 160, price: 1.42, checked: "2026-10-15" },
      woolies: { name: "Lebanese Cucumbers, each", url: "https://www.woolworths.com.au/shop/productdetails/137130/lebanese-cucumbers", stockcode: 137130, size: 160, price: 1.6, checked: "2026-10-15" },
    },
    {
      id: "capsicum", sec: 1, keeps: 7, name: "Green capsicum", unit: "g", note: "Shop buys whole capsicums (~220 g each); recipes weigh trimmed grams", same: false, approx: true,
      coles: { name: "Coles Capsicum Green Loose, each (approx. 220g)", url: "https://www.coles.com.au/product/coles-capsicum-green-loose-approx.-220g-7214862", size: 220, price: 1.74, checked: "2026-10-15" },
      woolies: { name: "Woolworths Capsicum Green, each", url: "https://www.woolworths.com.au/shop/productdetails/135156/woolworths-capsicum-green", stockcode: 135156, size: 220, price: 1.48, checked: "2026-10-15" },
    },
    {
      id: "rice", sec: 2, name: "Microwave rice pouch", unit: "pouches", unitSize: 250, note: "Woolworths is the Sunrice pouch. Coles Elsternwick does not deliver that pouch, so the Coles long grain 250g", same: false,
      coles: { name: "Coles Microwave Rice Long Grain White 250g", url: "https://www.coles.com.au/product/coles-microwave-rice-long-grain-white-250g-8471339", size: 1, price: 1.5, checked: "2026-12-14" },
      woolies: { name: "Sunrice Microwave White Long Grain Rice Pouch 250g", url: "https://www.woolworths.com.au/shop/productdetails/244755/sunrice-microwave-white-long-grain-rice-pouch", stockcode: 244755, size: 1, price: 3, checked: "2026-10-15" },
    },
    {
      id: "freshpasta", sec: 1, keeps: 5, name: "Fresh egg fettuccine", short: "Fettuccine", unit: "g", note: "Use within 3 days of opening. Freeze the rest in single portions; it cooks from frozen in 3 min", same: true,
      coles: { name: "Latina Fresh Egg Fettuccine Pasta 375g", url: "https://www.coles.com.au/product/latina-fresh-egg-fettuccine-pasta-375g-5051790", size: 375, price: 6, checked: "2026-10-26" },
      woolies: { name: "Latina Fresh Egg Fettuccine Pasta 375g", url: "https://www.woolworths.com.au/shop/productdetails/22081/latina-fresh-egg-fettuccine-pasta", stockcode: 22081, size: 375, price: 5.8, checked: "2026-10-26" },
    },
    {
      id: "chips", sec: 2, name: "Light oven chips", short: "Chips", unit: "g", note: "Woolworths is McCain Healthy Choice. Coles Elsternwick does not deliver that bag, so Coles Simply straight cut. Both are about 2.5 g fat per 100 g, so the spray stays on the schnitzel. A 1 kg bag is about three Standard plates", same: false,
      coles: { name: "Coles Simply Straight Cut Chips 1kg", url: "https://www.coles.com.au/product/coles-simply-straight-cut-chips-1kg-6477470", size: 1000, price: 3.15, checked: "2026-12-14" },
      woolies: { name: "McCain Straight Cut Healthy Choice 1kg", url: "https://www.woolworths.com.au/shop/productdetails/16536/mccain-straight-cut-healthy-choice", stockcode: 16536, size: 1000, price: 6.5, checked: "2026-12-08" },
    },
    {
      id: "corn", sec: 2, name: "Corn kernels", unit: "g", note: "Lives in the pantry", same: true,
      coles: { name: "Edgell Corn Kernels 420g", url: "https://www.coles.com.au/product/edgell-corn-kernels-420g-132045", size: 420, price: 2.2, checked: "2026-10-15" },
      woolies: { name: "Edgell Corn Kernels 420g", url: "https://www.woolworths.com.au/shop/productdetails/34437/edgell-corn-kernels", stockcode: 34437, size: 420, price: 2.2, checked: "2026-10-15" },
    },
    {
      id: "fzpeas", sec: 2, name: "Frozen peas", unit: "g", note: "", same: false,
      coles: { name: "Coles Frozen Garden Peas 1kg", url: "https://www.coles.com.au/product/coles-frozen-garden-peas-1kg-9054790", size: 1000, price: 4.5, checked: "2026-10-15" },
      woolies: {
        name: "Woolworths Frozen Australian Peas 1kg", url: "https://www.woolworths.com.au/shop/productdetails/754169/woolworths-frozen-australian-peas", stockcode: 754169, size: 1000, price: 4.5, checked: "2026-10-15",
        packs: [{ name: "Woolworths Peas 500g", url: "https://www.woolworths.com.au/shop/productdetails/754170/woolworths-peas", stockcode: 754170, size: 500, price: 2.75, checked: "2026-10-20" }],
      },
    },
    {
      id: "fzmix", sec: 2, name: "Frozen carrots, peas & corn", unit: "g", note: "", same: false,
      coles: { name: "Coles Frozen Carrot Corn & Peas 1kg", url: "https://www.coles.com.au/product/coles-frozen-carrot-corn-and-peas-1kg-7644872", size: 1000, price: 4.2, checked: "2026-10-15" },
      woolies: { name: "Woolworths Frozen Australian Carrots Peas & Corn 1kg", url: "https://www.woolworths.com.au/shop/productdetails/768569/woolworths-frozen-australian-carrots-peas-corn", stockcode: 768569, size: 1000, price: 5.5, checked: "2026-10-15" },
    },
    {
      id: "fzbroc", sec: 2, name: "Frozen broccoli", unit: "g", note: "", same: false,
      coles: { name: "Coles Frozen Broccoli Florets 500g", url: "https://www.coles.com.au/product/coles-frozen-broccoli-florets-500g-5341010", size: 500, price: 4, checked: "2026-10-15" },
      woolies: { name: "Woolworths Frozen Australian Broccoli Florets 500g", url: "https://www.woolworths.com.au/shop/productdetails/768559/woolworths-frozen-australian-broccoli-florets", stockcode: 768559, size: 500, price: 4, checked: "2026-10-15" },
    },
    {
      id: "fzasian", sec: 2, name: "Frozen stir-fry veg", unit: "g", note: "Coles doesn't list Birds Eye Oriental", same: false,
      coles: { name: "Coles Frozen Stir Fry Vegetables 500g", url: "https://www.coles.com.au/product/coles-frozen-stir-fry-vegetables-500g-7645092", size: 500, price: 2.5, checked: "2026-10-15" },
      woolies: { name: "Birds Eye Frozen Stir Fry Oriental Style 850g", url: "https://www.woolworths.com.au/shop/productdetails/768622/birds-eye-frozen-stir-fry-oriental-style", stockcode: 768622, size: 850, price: 6.2, checked: "2026-10-15" },
    },
    {
      id: "fzberry", sec: 2, name: "Frozen mixed berries", unit: "g", note: "", same: false,
      coles: { name: "Coles Frozen Mixed Berries 500g", url: "https://www.coles.com.au/product/coles-frozen-mixed-berries-500g-1301206", size: 500, price: 7, checked: "2026-10-15" },
      woolies: { name: "Woolworths Frozen Mixed Berries 500g", url: "https://www.woolworths.com.au/shop/productdetails/260010/woolworths-frozen-mixed-berries", stockcode: 260010, size: 500, price: 7, checked: "2026-10-15" },
    },
    {
      id: "coco", sec: 2, name: "Light coconut milk", unit: "mL", note: "Use 70mL per curry and freeze the rest", same: true,
      coles: { name: "Ayam 100% Natural Light Coconut Milk 270mL", url: "https://www.coles.com.au/product/ayam-100percent-natural-light-coconut-milk-270ml-9124341", size: 270, price: 4, checked: "2026-10-15" },
      woolies: { name: "Ayam 100% Natural Light Coconut Milk 270mL", url: "https://www.woolworths.com.au/shop/productdetails/180429/ayam-100-natural-light-coconut-milk", stockcode: 180429, size: 270, price: 4, checked: "2026-10-15" },
    },
    {
      id: "curry", sec: 2, name: "Red curry paste", unit: "g", note: "Coles doesn't list Maesri. In the Asian aisle", same: false,
      coles: { name: "Ayam Thai Red Curry Paste 195g", url: "https://www.coles.com.au/product/ayam-thai-red-curry-paste-195g-6801057", size: 195, price: 4, checked: "2026-10-15" },
      woolies: { name: "Maesri Paste Red Curry 114g", url: "https://www.woolworths.com.au/shop/productdetails/45458/maesri-paste-red-curry", stockcode: 45458, size: 114, price: 2.3, checked: "2026-10-15" },
    },
    {
      id: "soy", sec: 2, name: "Soy sauce", unit: "mL", note: "Woolworths special (usually $4.30). Coles and Woolworths panels differ slightly", same: false,
      coles: { name: "Lee Kum Kee Soy Sauce 500mL", url: "https://www.coles.com.au/product/lee-kum-kee-soy-sauce-500ml-9434699", size: 500, price: 4.3, checked: "2026-10-15" },
      woolies: { name: "Lee Kum Kee Soy Sauce Premium 500mL", url: "https://www.woolworths.com.au/shop/productdetails/198763/lee-kum-kee-soy-sauce-premium", stockcode: 198763, size: 500, price: 3.7, checked: "2026-10-15" },
    },
    {
      id: "parm", sec: 2, name: "Grated parmesan", unit: "g", note: "The old 100g Woolworths link is unavailable", same: true,
      coles: { name: "Perfect Italiano Cheese Grated Parmesan 125g", url: "https://www.coles.com.au/product/perfect-italiano-cheese-grated-parmesan-125g-5339878", size: 125, price: 4.5, checked: "2026-10-15" },
      woolies: { name: "Perfect Italiano Parmesan Cheese Grated Parmesan 125g", url: "https://www.woolworths.com.au/shop/productdetails/42161/perfect-italiano-parmesan-cheese-grated-parmesan", stockcode: 42161, size: 125, price: 4.5, checked: "2026-10-15" },
    },
    {
      id: "passata", sec: 2, name: "Passata", unit: "g", note: "Woolworths special (usually $4.80)", same: true,
      coles: {
        name: "Mutti Passata Tomato Puree 700g", url: "https://www.coles.com.au/product/mutti-passata-tomato-puree-700g-1809266", size: 700, price: 4.8, checked: "2026-10-15",
        packs: [{ name: "Mutti Tomato Passata 400g", url: "https://www.coles.com.au/product/mutti-tomato-passata-400g-2349503", size: 400, price: 3.7, checked: "2026-10-20" }],
      },
      woolies: {
        name: "Mutti Passata Tomato Puree 700g", url: "https://www.woolworths.com.au/shop/productdetails/795297/mutti-passata-tomato-puree", stockcode: 795297, size: 700, price: 3.8, checked: "2026-10-15",
        packs: [{ name: "Mutti Passata Tomato Puree 400g", url: "https://www.woolworths.com.au/shop/productdetails/290301/mutti-passata-tomato-puree", stockcode: 290301, size: 400, price: 3.7, checked: "2026-10-20" }],
      },
    },
    {
      id: "crumbfillet", sec: 2, name: "Crumbed chicken breast schnitzels", short: "Crumbed schnitzels", unit: "fillets", unitSize: 175, note: "Woolworths is two 175g oven-baked breast fillets, 63% chicken. Coles is four schnitzels of about 150g, 60% chicken, with more crumb. If the Woolworths pack is out, the $3 deli schnitzel stands in (190g, more fat). Chilled: freeze any you won't cook within 2 days", same: false,
      coles: { name: "Coles RSPCA Approved Chicken Breast Schnitzel Plain Crumb 600g", url: "https://www.coles.com.au/product/coles-rspca-approved-chicken-breast-schnitzel-plain-crumb-600g-5969865", size: 4, price: 7.6, checked: "2026-12-14" },
      woolies: {
        name: "Woolworths Oven Baked Chicken Breast Schnitzels 350g", url: "https://www.woolworths.com.au/shop/productdetails/433238/woolworths-oven-baked-chicken-breast-schnitzels", stockcode: 433238, size: 2, price: 10, checked: "2026-11-23",
        fallback: { name: "Chicken Schnitzel Crumbed From The Deli each", url: "https://www.woolworths.com.au/shop/productdetails/351196/chicken-schnitzel-crumbed-from-the-deli", stockcode: 351196, size: 1, price: 3, checked: "2026-11-23" },
      },
    },
    {
      id: "teriyaki_sauce", sec: 2, name: "Teriyaki sauce", unit: "g", note: "Coles lists a 240 g bottle; recipe weighs 50 g teriyaki per portion", same: false,
      coles: { name: "Kikkoman Gluten Free Sauce Thick Teriyaki 240g", url: "https://www.coles.com.au/product/kikkoman-gluten-free-sauce-thick-teriyaki-240g-5007594", size: 240, price: 3.4, checked: "2026-10-15" },
      woolies: { name: "Kikkoman Marinade Teriyaki 250mL", url: "https://www.woolworths.com.au/shop/productdetails/33948/kikkoman-marinade-teriyaki", stockcode: 33948, size: 250, price: 4, checked: "2026-10-15" },
    },
    {
      id: "oyster", sec: 2, name: "Oyster sauce", unit: "g", note: "Smaller bottle than the old 907g link", same: true,
      coles: { name: "Lee Kum Kee Panda Brand Oyster Sauce 255g", url: "https://www.coles.com.au/product/lee-kum-kee-panda-brand-oyster-sauce-255g-5873664", size: 255, price: 3.65, checked: "2026-10-15" },
      woolies: { name: "Lee Kum Kee Panda Brand Oyster Sauce 255g", url: "https://www.woolworths.com.au/shop/productdetails/65404/lee-kum-kee-panda-brand-oyster-sauce", stockcode: 65404, size: 255, price: 3.65, checked: "2026-10-15" },
    },
    {
      id: "carbonara", sec: 2, name: "Carbonara sauce", short: "Carbonara", unit: "g", note: "Woolworths jar is 490g. Coles doesn't stock that jar; its Leggo's carbonara is 540g. One pour is 122g either way", same: false,
      coles: { name: "Leggos Carbonara Pasta Sauce Jar 540g", url: "https://www.coles.com.au/product/leggos-carbonara-pasta-sauce-jar-540g-1825331", size: 540, price: 4.6, checked: "2026-11-29" },
      woolies: { name: "Leggo's Creamy Carbonara Pasta Sauce 490g", url: "https://www.woolworths.com.au/shop/productdetails/6038784/leggo-s-creamy-carbonara-pasta-sauce", stockcode: 6038784, size: 490, price: 3.3, checked: "2026-11-29" },
    },
    {
      id: "salsa", sec: 2, name: "Mild salsa", unit: "g", note: "Woolworths special (usually $6.50)", same: true,
      coles: { name: "Old El Paso Thick N Chunky Mild Salsa 395g", url: "https://www.coles.com.au/product/old-el-paso-thick-n-chunky-mild-salsa-395g-1712437", size: 395, price: 6.5, checked: "2026-10-15" },
      woolies: { name: "Old El Paso Thick N Chunky Salsa Mild 395g", url: "https://www.woolworths.com.au/shop/productdetails/6059611/old-el-paso-thick-n-chunky-salsa-mild", stockcode: 6059611, size: 395, price: 5.5, checked: "2026-10-15" },
    },
    {
      id: "taco", sec: 2, name: "Taco spice mix", unit: "g", note: "Coles had it on special at $2.50 on 2026-10-15", same: true,
      coles: { name: "Old El Paso Spice Mix For Tacos Mild 30g", url: "https://www.coles.com.au/product/old-el-paso-spice-mix-for-tacos-mild-30g-291377", size: 30, price: 3, checked: "2026-10-15" },
      woolies: { name: "Old El Paso Taco Spice Mix 30g", url: "https://www.woolworths.com.au/shop/productdetails/93444/old-el-paso-taco-spice-mix-taco-spice-mix", stockcode: 93444, size: 30, price: 3, checked: "2026-10-15" },
    },
    {
      id: "garlic", sec: 2, name: "Garlic paste", unit: "g", note: "Woolworths Garlic Paste (the old link) is unavailable", same: true,
      coles: { name: "Gourmet Garden Garlic Cold Blended Paste 80g", url: "https://www.coles.com.au/product/gourmet-garden-garlic-cold-blended-paste-80g-3022167", size: 80, price: 4.2, checked: "2026-10-15" },
      woolies: { name: "Gourmet Garden Cold Blend Pastes Garlic 80g", url: "https://www.woolworths.com.au/shop/productdetails/948491/gourmet-garden-cold-blend-pastes-garlic", stockcode: 948491, size: 80, price: 4.2, checked: "2026-10-15" },
    },
    {
      id: "ginger", sec: 2, name: "Ginger paste", unit: "g", note: "", same: true,
      coles: { name: "Gourmet Garden Ginger Cold Blended Paste 80g", url: "https://www.coles.com.au/product/gourmet-garden-ginger-cold-blended-paste-80g-3023206", size: 80, price: 4.2, checked: "2026-10-15" },
      woolies: { name: "Gourmet Garden Paste Ginger 80g", url: "https://www.woolworths.com.au/shop/productdetails/948511/gourmet-garden-paste-ginger", stockcode: 948511, size: 80, price: 4.2, checked: "2026-10-15" },
    },
    {
      id: "sesame", sec: 2, name: "Sesame oil", unit: "mL", note: "Coles had it on special at $4.00 on 2026-10-15", same: true,
      coles: { name: "Yeo's Sesame Oil 150mL", url: "https://www.coles.com.au/product/yeo's-sesame-oil-150ml-5077283", size: 150, price: 5, checked: "2026-10-15" },
      woolies: { name: "Yeo's Ingredients Sesame Oil 150mL", url: "https://www.woolworths.com.au/shop/productdetails/39319/yeo-s-ingredients-sesame-oil", stockcode: 39319, size: 150, price: 5, checked: "2026-10-15" },
    },
    {
      id: "gravy", sec: 2, name: "Gravy mix", unit: "g", note: "", same: true,
      coles: { name: "Gravox Traditional Gravy Mix 425g", url: "https://www.coles.com.au/product/gravox-traditional-gravy-mix-425g-121151", size: 425, price: 5.6, checked: "2026-10-15" },
      woolies: { name: "Gravox Traditional Gravy Mix 425g", url: "https://www.woolworths.com.au/shop/productdetails/38723/gravox-traditional-gravy-mix-traditional", stockcode: 38723, size: 425, price: 5.6, checked: "2026-10-15" },
    },
    {
      id: "honey", sec: 2, name: "Honey squeeze", unit: "g", note: "Coles 250g squeeze. The 400g bottle is not delivered from Elsternwick, and the old 1kg Woolworths link is unavailable", same: false,
      coles: { name: "Coles 100% Australian Pure Honey Squeeze 250g", url: "https://www.coles.com.au/product/coles-100-australian-pure-honey-squeeze-250g-6928681", size: 250, price: 4, checked: "2026-12-14" },
      woolies: { name: "Woolworths Pure Honey Twist & Squeeze 375g", url: "https://www.woolworths.com.au/shop/productdetails/753976/woolworths-pure-honey-twist-squeeze", stockcode: 753976, size: 375, price: 5.5, checked: "2026-10-15" },
    },
    {
      id: "muesli", sec: 2, name: "Natural muesli", unit: "g", note: "", same: true,
      coles: { name: "Uncle Tobys Natural Style Muesli 1kg", url: "https://www.coles.com.au/product/uncle-tobys-natural-style-muesli-1kg-132748", size: 1000, price: 8, checked: "2026-10-15" },
      woolies: { name: "Uncle Tobys Natural Style Swiss Blend Muesli 1kg", url: "https://www.woolworths.com.au/shop/productdetails/36370/uncle-tobys-natural-style-swiss-blend-muesli-breakfast-cereal", stockcode: 36370, size: 1000, price: 8, checked: "2026-10-15" },
    },
    {
      id: "pb", sec: 2, name: "Smooth peanut butter", unit: "g", note: "Coles had it half price at $3.45 on 2026-10-15. Loaded yoghurt bowl only", same: true,
      coles: { name: "Bega Peanut Butter Smooth 470g", url: "https://www.coles.com.au/product/bega-peanut-butter-smooth-470g-5398753", size: 470, price: 6.9, checked: "2026-10-15" },
      woolies: { name: "Bega Peanut Butter Smooth 470g", url: "https://www.woolworths.com.au/shop/productdetails/98046/bega-peanut-butter-smooth", stockcode: 98046, size: 470, price: 6.9, checked: "2026-10-15" },
    },
    {
      id: "spray", sec: 2, name: "Canola cooking spray", unit: "g", note: "Portions are weighed grams of spray, not a count of pumps (labels give no per-spray weight)", same: false,
      coles: { name: "Coles Canola Oil Cooking Spray 400g", url: "https://www.coles.com.au/product/coles-canola-oil-cooking-spray-400g-9418761", size: 400, price: 3, checked: "2026-10-27" },
      woolies: { name: "Woolworths Canola Cooking Spray 400g", url: "https://www.woolworths.com.au/shop/productdetails/346864/woolworths-canola-cooking-spray", stockcode: 346864, size: 400, price: 3, checked: "2026-10-27" },
    },
    {
      id: "butter", sec: 2, name: "Salted butter", unit: "g", note: "", same: false,
      coles: { name: "Coles Salted Butter 250g", url: "https://www.coles.com.au/product/coles-salted-butter-250g-313505", size: 250, price: 4.8, checked: "2026-10-27" },
      woolies: { name: "Woolworths Australian Butter Salted 250g", url: "https://www.woolworths.com.au/shop/productdetails/68978/woolworths-australian-butter-salted", stockcode: 68978, size: 250, price: 4.5, checked: "2026-10-27" },
    },
    {
      id: "lightmayo", sec: 2, name: "Hellmann's Light mayo", unit: "g", note: "", same: true,
      coles: { name: "Hellmann's Squeeze Light Mayonnaise 432g", url: "https://www.coles.com.au/product/hellmann's-squeeze-light-mayonnaise-432g-5493481", size: 432, price: 8.5, checked: "2026-10-27" },
      woolies: { name: "Hellmann's Light Mayo Squeeze Bottle 432g", url: "https://www.woolworths.com.au/shop/productdetails/232236/hellmann-s-light-mayo-squeeze-bottle", stockcode: 232236, size: 432, price: 6.5, checked: "2026-10-27" },
    },
    {
      id: "kewpie", sec: 2, name: "Kewpie mayonnaise", unit: "g", note: "", same: true,
      coles: { name: "Kewpie Mayonnaise 300g", url: "https://www.coles.com.au/product/kewpie-mayonnaise-300g-4604984", size: 300, price: 5, checked: "2026-10-27" },
      woolies: { name: "Kewpie Japanese Mayonnaise 300g", url: "https://www.woolworths.com.au/shop/productdetails/250311/kewpie-japanese-mayonnaise", stockcode: 250311, size: 300, price: 6.5, checked: "2026-10-27" },
    },
    {
      id: "paprika", sec: 2, name: "Ground paprika", unit: "g", note: "Spice jars are NIP-exempt; macros use AFCD until a label is found. Coles $2.90 and Woolworths $3.50 are estimates (not in labels-c notes)", same: true,
      coles: { name: "Masterfoods H&s Paprika Ground Jar 33g", url: "https://www.coles.com.au/product/masterfoods-hands-paprika-ground-jar-33g-1058083", size: 33, price: 2.9, checked: "2026-10-27", unconfirmed: true },
      woolies: { name: "MasterFoods Paprika Ground 33g", url: "https://www.woolworths.com.au/shop/productdetails/6019596/masterfoods-paprika-ground", stockcode: 6019596, size: 33, price: 3.5, checked: "2026-10-27", unconfirmed: true },
    },
    {
      id: "olive", sec: 2, name: "Extra virgin olive oil", unit: "mL", note: "", same: false,
      coles: { name: "Coles Extra Virgin Olive Oil 500mL", url: "https://www.coles.com.au/product/coles-extra-virgin-olive-oil-500ml-5449504", size: 500, price: 9, checked: "2026-10-27" },
      woolies: { name: "Woolworths Spanish Extra Virgin Olive Oil 500mL", url: "https://www.woolworths.com.au/shop/productdetails/698956/woolworths-spanish-extra-virgin-olive-oil", stockcode: 698956, size: 500, price: 9, checked: "2026-10-27" },
    },
    {
      id: "fishsauce", sec: 2, name: "Fish sauce", unit: "mL", note: "", same: true,
      coles: { name: "Squid Fish Sauce 300mL", url: "https://www.coles.com.au/product/squid-fish-sauce-300ml-5420998", size: 300, price: 2.85, checked: "2026-10-27" },
      woolies: { name: "Squid Brand Fish Sauce 300mL", url: "https://www.woolworths.com.au/shop/productdetails/99484/squid-brand-fish-sauce", stockcode: 99484, size: 300, price: 2.85, checked: "2026-10-27" },
    },
    {
      id: "vegoil", sec: 2, name: "Vegetable oil", unit: "mL", note: "Crisco at both stores; Coles Simply vegetable oil was unavailable when checked", same: true,
      coles: { name: "Crisco Blended Vegetable Oil 2L", url: "https://www.coles.com.au/product/crisco-blended-vegetable-oil-2l-126814", size: 2000, price: 8.5, checked: "2026-10-27" },
      woolies: { name: "Crisco Vegetable Blended Oil 2L", url: "https://www.woolworths.com.au/shop/productdetails/33311/crisco-vegetable-blended-oil", stockcode: 33311, size: 2000, price: 8.5, checked: "2026-10-27" },
    },
    {
      id: "tomsauce", sec: 2, name: "Tomato sauce", unit: "mL", note: "", same: true,
      coles: { name: "MasterFoods Squeezy Sauce Tomato 500mL", url: "https://www.coles.com.au/product/masterfoods-squeezy-sauce-tomato-500ml-7717331", size: 500, price: 4.2, checked: "2026-10-27" },
      woolies: { name: "MasterFoods Tomato Sauce 500mL", url: "https://www.woolworths.com.au/shop/productdetails/99633/masterfoods-tomato-sauce", stockcode: 99633, size: 500, price: 3, checked: "2026-10-27" },
    },
    {
      id: "sesameseed", sec: 2, name: "Sesame seeds", unit: "g", note: "Coles $2.50 is an estimate (not in labels-c notes)", same: false,
      coles: { name: "Coles Sesame Seeds 150g", url: "https://www.coles.com.au/product/coles-sesame-seeds-150g-3559523", size: 150, price: 2.5, checked: "2026-10-27", unconfirmed: true },
      woolies: { name: "Woolworths Sesame Seeds 100g", url: "https://www.woolworths.com.au/shop/productdetails/501762/woolworths-sesame-seeds", stockcode: 501762, size: 100, price: 1.65, checked: "2026-10-27" },
    },
    {
      id: "sourdough", sec: 1, keeps: 5, name: "Sourdough sandwich loaf", short: "Sourdough", unit: "g", note: "Toasty Loaded uses 84 g (label serve); weigh slices if needed", same: true,
      coles: { name: "Abbott's Bakery Sourdough White 760g", url: "https://www.coles.com.au/product/abbott's-bakery-sourdough-white-760g-6420585", size: 760, price: 5.5, checked: "2026-10-27" },
      woolies: { name: "Abbott's Bakery Sourdough White Bread Sandwich Slice Loaf 760g", url: "https://www.woolworths.com.au/shop/productdetails/289456/abbott-s-bakery-sourdough-white-bread-sandwich-slice-loaf", stockcode: 289456, size: 760, price: 4.9, checked: "2026-10-27" },
    },
    {
      id: "avocado", sec: 1, keeps: 5, name: "Hass avocado", unit: "g", note: "Loose fruit, no pack panel; shop buys whole avocados (~150 g usable) and recipes weigh edible grams", same: false, approx: true,
      coles: { name: "Coles Hass Avocados 1 Each", url: "https://www.coles.com.au/product/coles-hass-avocados-1-each-5900530", size: 150, price: 2.7, checked: "2026-10-27" },
      woolies: { name: "Hass Avocado each", url: "https://www.woolworths.com.au/shop/productdetails/120080/hass-avocado", stockcode: 120080, size: 150, price: 2.7, checked: "2026-10-27" },
    },
  ];
  var AMOUNTS = {
    toasty: { bread: { L: 2, S: 2, X: 0 }, ham: 100, cheese: { L: 20, S: 40, X: 40 }, spinach: 20, toms: 50, sourdough: { L: 0, S: 0, X: 84 }, spray: { L: 1, S: 0, X: 0 }, butter: { L: 0, S: 5, X: 5 } },
    eggmuffin: { eggs: 3, ham: 50, muffin: { L: 1, S: 2, X: 2 }, cheese: { L: 0, S: 20, X: 40 }, spinach: 20, spray: { L: 1, S: 1, X: 1 }, tomsauce: { L: 15, S: 15, X: 15 }, butter: { L: 0, S: 0, X: 5 } },
    yogbowl: { yog: 250, fzberry: 100, honey: 7, muesli: { L: 0, S: 40, X: 60 }, pb: { L: 0, S: 0, X: 16 } },
    brekwrap: { eggs: 3, ham: 50, wraps: { L: 1, S: 1, X: 2 }, cheese: { L: 0, S: 20, X: 30 }, salsa: 30, spinach: 20, spray: { L: 1, S: 1, X: 1 } },
    tenderwrap: { breast: 200, wraps: { L: 1, S: 2, X: 2 }, cheese: { L: 20, S: 30, X: 50 }, salsa: 30, spinach: 20, cucumber: 80, toms: 50, lightmayo: { L: 0, S: 0, X: 15 } },
    burritobowl: { rice: { L: 1 / 3, S: 0.5, X: 0.75 }, breast: 200, corn: 80, capsicum: 110, salsa: 30, taco: 4, yog: 50, cheese: { L: 0, S: 30, X: 30 }, avocado: { L: 0, S: 0, X: 70 } },
    teriyaki: { breast: 200, teriyaki_sauce: 50, rice: { L: 1 / 3, S: 0.5, X: 0.75 }, fzasian: 150, sesameseed: { L: 0, S: 3, X: 3 }, kewpie: { L: 0, S: 0, X: 15 } },
    carbonara: { breast: 200, freshpasta: { L: 50, S: 80, X: 110 }, carbonara: 122, fzbroc: 100 },
    schnitzel: { crumbfillet: 1, chips: { L: 50, S: 300, X: 400 }, fzpeas: 100, gravy: { L: 0, S: 10, X: 10 }, ham: { L: 0, S: 60, X: 60 }, spray: 1 },
    koreanbeef: { mince: 200, soy: 40, honey: { L: 14, S: 21, X: 21 }, sesame: 5, garlic: 5, ginger: 5, rice: { L: 1 / 3, S: 0.5, X: 0.75 }, eggs: { L: 0, S: 1, X: 1 }, fzbroc: 150, spray: { L: 0, S: 1, X: 1 } },
    bolognese: { mince: 200, passata: 280, fzmix: 100, garlic: 5, freshpasta: { L: 50, S: 80, X: 110 }, parm: { L: 0, S: 10, X: 20 }, olive: { L: 0, S: 0, X: 5 } },
    redcurry: { breast: 200, curry: 15, coco: { L: 70, S: 70, X: 100 }, fzasian: 150, rice: { L: 1 / 3, S: 0.5, X: 0.75 }, fishsauce: 5 },
    friedrice: { breast: 160, eggs: 2, rice: { L: 1 / 3, S: 0.5, X: 0.75 }, fzpeas: 60, corn: { L: 0, S: 60, X: 60 }, soy: 40, oyster: 20, sesame: { L: 0, S: 5, X: 5 }, spray: { L: 1, S: 1, X: 0 }, vegoil: { L: 0, S: 0, X: 10 } },
    snackplate: { eggs: { L: 2, S: 2, X: 3 }, cucumber: 80, toms: 50, cheese: { L: 0, S: 20, X: 20 } },
  };

  function round2(x) {
    return Math.round(x * 100) / 100;
  }

  /* Deli counters sell by 100 g, minimum 100 g. Round up so the owner never runs short. */
  function deliGrams(needGrams) {
    return Math.max(100, Math.ceil(needGrams / 100) * 100);
  }

  function packLabel(product, unit) {
    if (product.sizeLabel) return product.sizeLabel;
    return product.size + (/^(g|mL)$/.test(unit) ? unit : " " + unit);
  }

  function singular(unit) {
    return unit.replace(/(ch|sh|x)es$/, "$1").replace(/s$/, "");
  }

  function pickMatches(product, pickId) {
    if (pickId == null || pickId === "") return false;
    if (product.stockcode != null && product.stockcode == pickId) return true;
    if (typeof product.url === "string" && product.url === pickId) return true;
    return false;
  }

  function partBuy(n, prod, item) {
    return prod.size === 1 ? n + " " + (n === 1 ? singular(item.unit) : item.unit) : n + " × " + packLabel(prod, item.unit);
  }

  function partsFromCounts(candidates, counts) {
    var parts = [];
    for (var i = 0; i < candidates.length; i++) {
      if (counts[i] > 0) parts.push({ product: candidates[i], quantity: counts[i], cost: round2(counts[i] * candidates[i].price) });
    }
    parts.sort(function (a, b) {
      return b.product.size - a.product.size;
    });
    return parts;
  }

  function primaryPart(parts, main) {
    var pick = parts[0];
    var best = parts[0].quantity * parts[0].product.size;
    for (var i = 0; i < parts.length; i++) {
      var amt = parts[i].quantity * parts[i].product.size;
      if (amt > best || (amt === best && parts[i].product === main)) {
        best = amt;
        pick = parts[i];
      }
    }
    return pick;
  }

  function productInParts(prod, parts) {
    for (var i = 0; i < parts.length; i++) if (parts[i].product === prod) return true;
    return false;
  }

  function cheapestSinglePack(candidates) {
    var pick = candidates[0];
    for (var ci = 1; ci < candidates.length; ci++) {
      if (candidates[ci].price < pick.price) pick = candidates[ci];
    }
    return [{ product: pick, quantity: 1, cost: round2(pick.price) }];
  }

  function bestPackMix(candidates, need, slack, main) {
    var minCover = need - slack;
    var maxCounts = candidates.map(function (c) {
      return Math.max(1, Math.ceil(minCover / c.size));
    });
    var best = null;
    function search(idx, counts, totalSize, rawCost, packCount, mainCount) {
      if (idx === candidates.length) {
        if (totalSize + 1e-9 < minCover || packCount < 1) return;
        var cost = round2(rawCost);
        var leftover = totalSize - need;
        if (
          !best ||
          cost < best.cost ||
          (cost === best.cost && leftover < best.leftover) ||
          (cost === best.cost && leftover === best.leftover && packCount < best.packCount) ||
          (cost === best.cost && leftover === best.leftover && packCount === best.packCount && mainCount > best.mainCount)
        ) {
          best = { cost: cost, leftover: leftover, packCount: packCount, mainCount: mainCount, counts: counts.slice() };
        }
        return;
      }
      var c = candidates[idx];
      for (var n = 0; n <= maxCounts[idx]; n++) {
        counts[idx] = n;
        search(idx + 1, counts, totalSize + n * c.size, rawCost + n * c.price, packCount + n, mainCount + (idx === 0 ? n : 0));
      }
    }
    search(0, new Array(candidates.length), 0, 0, 0, 0);
    return best;
  }

  function storeLine(item, product, need, pickId) {
    if (product.perKg) {
      var grams = deliGrams(need);
      return { product: product, quantity: grams / 1000, cost: round2((grams / 1000) * product.price), buy: grams + "g from the deli" };
    }
    var candidates = product.packs && product.packs.length ? [product].concat(product.packs) : null;
    var slack = item.approx ? PACK_SLACK : 0;
    function qtyFor(c) {
      return Math.max(1, Math.ceil((need - slack) / c.size - 1e-9));
    }
    var parts;
    if (candidates) {
      var forced = null;
      for (var fi = 0; fi < candidates.length; fi++) {
        if (pickMatches(candidates[fi], pickId)) {
          forced = candidates[fi];
          break;
        }
      }
      if (forced) {
        var fq = qtyFor(forced);
        parts = [{ product: forced, quantity: fq, cost: round2(fq * forced.price) }];
      } else {
        var mix = bestPackMix(candidates, need, slack, product);
        parts = mix ? partsFromCounts(candidates, mix.counts) : cheapestSinglePack(candidates);
      }
    } else {
      var chosen = product;
      var n = Math.max(1, Math.ceil((need - slack) / chosen.size - 1e-9));
      return {
        product: chosen,
        quantity: n,
        cost: round2(n * chosen.price),
        buy: partBuy(n, chosen, item),
      };
    }
    var primary = primaryPart(parts, product);
    var totalSize = 0;
    var lineCost = 0;
    for (var pi = 0; pi < parts.length; pi++) {
      totalSize += parts[pi].quantity * parts[pi].product.size;
      lineCost += parts[pi].cost;
    }
    var line = {
      product: primary.product,
      quantity: primary.quantity,
      cost: round2(lineCost),
      buy: parts.map(function (p) {
        return partBuy(p.quantity, p.product, item);
      }).join(" + "),
      parts: parts,
    };
    line.candidates = candidates.map(function (c) {
      var q = qtyFor(c);
      return { product: c, quantity: q, cost: round2(q * c.price) };
    });
    var leftoverAmt = totalSize - need;
    if (leftoverAmt > 1e-6) line.leftover = round2(leftoverAmt);
    var alts = [];
    for (var j = 0; j < candidates.length; j++) {
      if (!productInParts(candidates[j], parts)) alts.push(candidates[j]);
    }
    if (alts.length) line.alts = alts;
    return line;
  }

  function wooliesWithPacks(main, packs) {
    if (!packs.length) {
      if (!main.packs) return main;
      var bare = Object.assign({}, main);
      delete bare.packs;
      return bare;
    }
    return Object.assign({}, main, { packs: packs });
  }

  function liveWoolies(p, live) {
    if (!(typeof live.price === "number" && live.price > 0)) return p;
    var was = typeof live.was === "number" && live.was > live.price ? live.was : null;
    return Object.assign({}, p, { price: live.price, was: was, live: true });
  }

  function wooliesFallbackProduct(mainP, prices) {
    var fb = mainP && mainP.fallback;
    if (!fb || fb.stockcode == null) return null;
    var liveFb = prices[fb.stockcode];
    if (liveFb && liveFb.available === false) return null;
    var prod = fb;
    if (liveFb && typeof liveFb.price === "number" && liveFb.price > 0) prod = liveWoolies(fb, liveFb);
    return Object.assign({}, prod, { fallbackFor: mainP.name });
  }

  function wooliesWhenMainUnavailable(it, mainP, prices) {
    var fb = wooliesFallbackProduct(mainP, prices);
    if (fb) return Object.assign({}, it, { woolies: fb });
    return Object.assign({}, it, { woolies: null, wooliesUnavailable: mainP });
  }

  /* prices: { [stockcode]: { price, was, special, available } } read live from Woolworths. */
  function applyLivePrices(items, prices) {
    if (!prices) return items;
    return items.map(function (it) {
      var p = it.woolies;
      if (!p) return it;
      var hadPacks = p.packs && p.packs.length;
      var live = prices[p.stockcode];
      if (!hadPacks) {
        if (!live) return it;
        if (live.available === false) return wooliesWhenMainUnavailable(it, p, prices);
        if (!(typeof live.price === "number" && live.price > 0)) return it;
        var nextOnly = liveWoolies(p, live);
        return nextOnly === p ? it : Object.assign({}, it, { woolies: nextOnly });
      }
      var packs = p.packs.slice();
      var packsMut = false;
      packs = packs.map(function (pk) {
        var livePk = prices[pk.stockcode];
        if (!livePk) return pk;
        if (livePk.available === false) {
          packsMut = true;
          return null;
        }
        if (pk.sizeLabel) return pk;
        var nextPk = liveWoolies(pk, livePk);
        if (nextPk !== pk) packsMut = true;
        return nextPk;
      }).filter(Boolean);
      if (packs.length !== p.packs.length) packsMut = true;
      if (live && live.available === false) {
        if (packs.length) return Object.assign({}, it, { woolies: wooliesWithPacks(packs[0], packs.slice(1)) });
        return wooliesWhenMainUnavailable(it, p, prices);
      }
      var main = p;
      var mainMut = false;
      if (live) {
        main = liveWoolies(p, live);
        mainMut = main !== p;
      }
      if (!mainMut && !packsMut) return it;
      return Object.assign({}, it, { woolies: wooliesWithPacks(main, packs) });
    });
  }

  function colesId(product) {
    var m = product && typeof product.url === "string" && /-(\d{4,7})$/.exec(product.url);
    return m ? m[1] : null;
  }

  function liveColes(p, live) {
    if (!(typeof live.price === "number" && live.price > 0)) return p;
    var was = typeof live.was === "number" && live.was > live.price ? live.was : null;
    return Object.assign({}, p, { price: live.price, was: was, live: true });
  }

  function colesFallbackProduct(mainP, prices) {
    var fb = mainP && mainP.fallback;
    if (!fb) return null;
    var cid = colesId(fb);
    if (!cid) return null;
    var liveFb = prices[cid];
    if (liveFb && liveFb.available === false) return null;
    var prod = fb;
    if (liveFb && typeof liveFb.price === "number" && liveFb.price > 0) prod = liveColes(fb, liveFb);
    return Object.assign({}, prod, { fallbackFor: mainP.name });
  }

  function colesWhenMainUnavailable(it, mainP, prices) {
    var fb = colesFallbackProduct(mainP, prices);
    if (fb) return Object.assign({}, it, { coles: fb });
    return Object.assign({}, it, { coles: null, colesUnavailable: mainP });
  }

  /* prices: { [Coles product id]: { price, was, special, available } } read live from Coles. */
  function colesWithPacks(main, packs) {
    if (!packs.length) {
      if (!main.packs) return main;
      var bare = Object.assign({}, main);
      delete bare.packs;
      return bare;
    }
    return Object.assign({}, main, { packs: packs });
  }

  function applyColesPrices(items, prices) {
    if (!prices) return items;
    return items.map(function (it) {
      var p = it.coles;
      if (!p) return it;
      var hadPacks = p.packs && p.packs.length;
      var live = prices[colesId(p)];
      if (!hadPacks) {
        if (live && live.available === false) return colesWhenMainUnavailable(it, p, prices);
        var mainOnly = live ? liveColes(p, live) : p;
        return mainOnly === p ? it : Object.assign({}, it, { coles: mainOnly });
      }
      var packs = p.packs.slice();
      var packsMut = false;
      packs = packs.map(function (pk) {
        var livePk = prices[colesId(pk)];
        if (!livePk) return pk;
        if (livePk.available === false) {
          packsMut = true;
          return null;
        }
        var next = liveColes(pk, livePk);
        if (next !== pk) packsMut = true;
        return next;
      }).filter(Boolean);
      if (packs.length !== p.packs.length) packsMut = true;
      if (live && live.available === false) {
        if (packs.length) return Object.assign({}, it, { coles: colesWithPacks(packs[0], packs.slice(1)) });
        return colesWhenMainUnavailable(it, p, prices);
      }
      var main = live ? liveColes(p, live) : p;
      if (main === p && !packsMut) return it;
      return Object.assign({}, it, { coles: colesWithPacks(main, packs) });
    });
  }

  /* An AMOUNTS value is a number (every portion) or {L, S, X}; a portion amount of 0 means that portion doesn't use the item. */
  function tierAmount(v, tier) {
    if (typeof v === "number") return v;
    var a = v && v[tier || "S"];
    return typeof a === "number" ? a : 0;
  }

  function create(items, amounts) {
    var byId = {};
    items.forEach(function (it) {
      byId[it.id] = it;
    });

    function amountFor(meal, id, tier) {
      var per = amounts[meal];
      return per && Object.prototype.hasOwnProperty.call(per, id) ? tierAmount(per[id], tier) : 0;
    }

    function buildShopNeed(picks, fixtureDays, dayMeals) {
      var need = {};
      var used = {};
      var days = {};
      function addMeal(meal, serves, day, tier) {
        var per = amounts[meal];
        if (!serves || !per) return;
        Object.keys(per).forEach(function (id) {
          var a = tierAmount(per[id], tier);
          if (!(a > 0)) return;
          need[id] = (need[id] || 0) + a * serves;
          var u = (used[id] = used[id] || []);
          if (u.indexOf(meal) < 0) u.push(meal);
          if (day) (days[id] = days[id] || {})[day] = true;
        });
      }
      Object.keys(picks).forEach(function (meal) {
        addMeal(meal, picks[meal], null, "S");
      });
      (dayMeals || []).forEach(function (dm) {
        addMeal(dm.meal, 1, dm.day, dm.t === "L" || dm.t === "X" ? dm.t : "S");
      });
      if (typeof fixtureDays === "number") {
        if (fixtureDays > 0) {
          items.forEach(function (it) {
            if (it.sec === 0) need[it.id] = fixtureDays;
          });
        }
      } else if (fixtureDays && typeof fixtureDays === "object" && !Array.isArray(fixtureDays)) {
        Object.keys(fixtureDays).forEach(function (id) {
          if (id === "__proto__") return;
          var n = fixtureDays[id];
          if (typeof n === "number" && isFinite(n) && n > 0) need[id] = (need[id] || 0) + n;
        });
      }
      return { need: need, used: used, days: days };
    }

    function haveForRow(have, id, need) {
      if (!have || !Object.prototype.hasOwnProperty.call(have, id)) return 0;
      var v = have[id];
      if (typeof v !== "number" || !isFinite(v) || v <= 0) return 0;
      return Math.min(v, need);
    }

    function rowCovered(need, h) {
      if (!(need > 0) || !(h > 0)) return false;
      var shortfall = need - h;
      return shortfall <= Math.max(1e-9, 0.05 * need);
    }

    function shopRow(it, n, used, days, buy, h, packPick) {
      var woolPick = packPick && packPick.woolies ? packPick.woolies[it.id] : undefined;
      var colesPick = packPick && packPick.coles ? packPick.coles[it.id] : undefined;
      var row = {
        id: it.id,
        sec: it.sec,
        name: it.name,
        unit: it.unit,
        need: n,
        used: used[it.id] || [],
        days: Object.keys(days[it.id] || {}).sort(),
        coles: it.coles ? storeLine(it, it.coles, buy, colesPick) : null,
        woolies: it.woolies ? storeLine(it, it.woolies, buy, woolPick) : null,
        wooliesUnavailable: it.wooliesUnavailable || null,
        colesUnavailable: it.colesUnavailable || null,
      };
      if (h > 0) row.have = h;
      return row;
    }

    function shopList(picks, fixtureDays, dayMeals, have, packPick) {
      var built = buildShopNeed(picks, fixtureDays, dayMeals);
      var need = built.need;
      var used = built.used;
      var days = built.days;
      var out = [];
      items.forEach(function (it) {
        var n = need[it.id];
        if (!(n > 0)) return;
        var h = haveForRow(have, it.id, n);
        if (rowCovered(n, h)) return;
        out.push(shopRow(it, n, used, days, n - h, h, packPick));
      });
      return out;
    }

    function coveredList(picks, fixtureDays, dayMeals, have) {
      var built = buildShopNeed(picks, fixtureDays, dayMeals);
      var need = built.need;
      var used = built.used;
      var days = built.days;
      var out = [];
      items.forEach(function (it) {
        var n = need[it.id];
        if (!(n > 0)) return;
        var h = haveForRow(have, it.id, n);
        if (!rowCovered(n, h)) return;
        out.push({
          id: it.id,
          sec: it.sec,
          name: it.name,
          unit: it.unit,
          need: n,
          have: h,
          used: used[it.id] || [],
          days: Object.keys(days[it.id] || {}).sort(),
          covered: true,
        });
      });
      return out;
    }

    function storeTotals(rows, store, ticks) {
      var t = { total: 0, left: 0, missed: [] };
      rows.forEach(function (r) {
        var line = r[store];
        if (!line) {
          t.missed.push(r.id);
          return;
        }
        t.total += line.cost;
        if (!ticks[r.id]) t.left += line.cost;
      });
      t.total = round2(t.total);
      t.left = round2(t.left);
      return t;
    }

    function mealCost(meal, store) {
      var per = amounts[meal];
      if (!per) return null;
      var other = store === "coles" ? "woolies" : "coles";
      var sum = 0;
      Object.keys(per).forEach(function (id) {
        var q = tierAmount(per[id], "S");
        var it = byId[id];
        var p = it && (it[store] || it[other]);
        if (!(q > 0) || !p) return;
        if (p.perKg) sum += (q / 1000) * p.price;
        else {
          var unit = p.price / p.size;
          if (p.packs) {
            p.packs.forEach(function (pk) {
              var u = pk.price / pk.size;
              if (u < unit) unit = u;
            });
          }
          sum += q * unit;
        }
      });
      return round2(sum);
    }

    function usedIn(id) {
      return Object.keys(amounts).filter(function (meal) {
        var v = amounts[meal][id];
        return v !== undefined && ["L", "S", "X"].some(function (t) {
          return tierAmount(v, t) > 0;
        });
      });
    }

    function checked(store) {
      var dates = [];
      items.forEach(function (it) {
        var p = it[store];
        if (!p) return;
        dates.push(p.checked);
        if (p.packs) p.packs.forEach(function (pk) {
          dates.push(pk.checked);
        });
      });
      return dates.sort()[0] || null;
    }

    return {
      ITEMS: items,
      AMOUNTS: amounts,
      item: function (id) {
        return byId[id];
      },
      deliGrams: deliGrams,
      amountFor: amountFor,
      shopList: shopList,
      coveredList: coveredList,
      storeTotals: storeTotals,
      mealCost: mealCost,
      usedIn: usedIn,
      checked: checked,
      colesChecked: function () {
        return checked("coles");
      },
    };
  }

  function shopNeedLabel(row, fmt) {
    if (!row || typeof row !== "object" || typeof fmt !== "function") return "";
    var needText = fmt(row.need, row.unit);
    var out = "need " + needText;
    if (!(row.have > 0)) return out;
    return out + " · have " + fmt(row.have, row.unit);
  }

  /* A batch's uses is one amount per serve of every meal that cooks that batch.
     Copy it onto those meals' amounts when the meal doesn't already list the item,
     so the shop, the kitchen and the macros count it with everything else.
     An amount already on the meal wins, which keeps the bolognese tub ingredients from being added twice. */
  function foldPrepUses(amounts, mealsApi) {
    if (!mealsApi || !Array.isArray(mealsApi.MEALS) || !Array.isArray(mealsApi.BATCHES)) return;
    var byBatch = {};
    mealsApi.BATCHES.forEach(function (b) {
      if (b && b.id) byBatch[b.id] = b;
    });
    mealsApi.MEALS.forEach(function (m) {
      var row = amounts[m.id];
      if (!row || !Array.isArray(m.batch)) return;
      m.batch.forEach(function (bid) {
        var uses = byBatch[bid] && byBatch[bid].uses;
        if (!uses || typeof uses !== "object") return;
        Object.keys(uses).forEach(function (id) {
          if (id === "__proto__" || Object.prototype.hasOwnProperty.call(row, id)) return;
          var v = uses[id];
          if (typeof v === "number") {
            if (v > 0) row[id] = v;
            return;
          }
          if (v && typeof v === "object") row[id] = v;
        });
      });
    });
  }

  function loadedMeals() {
    if (root && root.WeekdayFuelMeals) return root.WeekdayFuelMeals;
    if (typeof require === "function") {
      try { return require("./meals.js"); } catch (e) { return null; }
    }
    return null;
  }

  foldPrepUses(AMOUNTS, loadedMeals());

  var api = create(ITEMS, AMOUNTS);
  api.shopNeedLabel = shopNeedLabel;
  api.create = create;
  api.applyLivePrices = applyLivePrices;
  api.applyColesPrices = applyColesPrices;
  api.colesId = colesId;
  api.RETIRED = RETIRED;
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.WeekdayFuelCatalogue = api;
})(this);
