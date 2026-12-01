'use strict';
/* Picks an emoji for a product or category from its name (German + English keywords).
   An icon set by hand in Verwaltung always wins. Used by the guest page and the admin forms. */
(function () {
  const PRODUCT = [
    [/schnitzelsemmel|schnitzelbrot/, '🥪'], [/gulasch|suppe|soup|eintopf|chili/, '🍲'], [/schnitzel/, '🥩'], [/käsekrainer|bratwurst|würstel|wurst|hot ?dog|frankfurter|krainer/, '🌭'], [/leberkä|semmel|sandwich|weckerl|toast|brötchen/, '🥪'],
    [/burger/, '🍔'], [/pommes|fries|wedges/, '🍟'], [/gulasch|suppe|soup|eintopf|chili/, '🍲'], [/pizza|flammkuchen/, '🍕'], [/hendl|huhn|chicken|grillhendl/, '🍗'],
    [/fisch|steckerl|fish|forelle/, '🐟'], [/spare ?ribs|ripperl|ribs|schwein|braten|stelze/, '🍖'], [/salat|salad/, '🥗'], [/brezel|breze|pretzel/, '🥨'],
    [/käse|cheese/, '🧀'], [/pasta|nudel|spaghetti/, '🍝'], [/maroni|kastanie/, '🌰'], [/mais|corn/, '🌽'], [/kartoffel|erdäpfel|potato/, '🥔'],
    [/kaiserschmarrn|palatschinke|pancake|crepe/, '🥞'], [/strudel|pie|kuchen|torte|cake|schnitte/, '🍰'], [/krapfen|donut|berliner/, '🍩'],
    [/\beis\b|eisbecher|eiscreme|ice ?cream|gelato/, '🍦'], [/waffel|waffle/, '🧇'], [/kekse|cookie|lebkuchen/, '🍪'], [/schoko|chocolate/, '🍫'], [/zuckerwatte|candy|süß/, '🍭'],
    [/cola|fanta|sprite|limo|almdudler|eistee|ice ?tea|red ?bull|energy/, '🥤'],
    [/kaffee|melange|cappuccino|espresso|coffee|verlängerter|latte/, '☕'], [/tee|tea|punsch|kinderpunsch/, '🫖'], [/glühwein|mulled/, '🍷'],
    [/bier|krügerl|seidl|pils|märzen|weizen|beer|lager|zwickl/, '🍺'], [/radler|shandy/, '🍺'], [/spritzer|wein|wine|sekt|prosecco|rosé|veltliner/, '🍷'],
    [/schnaps|obstler|shot|likör|williams|marille/, '🥃'], [/most|cider|apfel|apple/, '🍏'], [/saft|juice|orange/, '🧃'], [/mineral|wasser|water|soda/, '💧'],
    [/milch|kakao|milk|cocoa/, '🥛'], [/cocktail|aperol|hugo/, '🍹'],
    [/pfand|becher|deposit|cup/, '♻️'], [/los|tombola|raffle/, '🎟️'], [/eintritt|ticket|entry/, '🎫'],
  ];
  const CATEGORY = [
    [/getränk|drink|alkoholfrei|soft/, '🥤'], [/bier|wein|beer|wine|bar|schank/, '🍺'], [/mehlspeis|süß|dessert|kuchen|cake|sweet/, '🍰'],
    [/kaffee|coffee/, '☕'], [/grill|bbq/, '🔥'], [/essen|speisen|food|küche|kitchen|hauptspeis/, '🍽️'], [/snack/, '🥨'], [/pfand|deposit/, '♻️'], [/tombola|los/, '🎟️'],
  ];
  function guess(name, table, fallback) {
    const n = String(name || '').toLowerCase();
    for (const [re, ic] of table) if (re.test(n)) return ic;
    return fallback;
  }
  window.festIcon = {
    product: (p, cat) => (p && p.icon) || guess(p && p.name, PRODUCT, '') || (cat && window.festIcon.category(cat)) || '🍽️',
    category: (c) => (c && c.icon) || guess(c && c.name, CATEGORY, '') || guess(c && c.name, PRODUCT, '🍽️'),
    guessProduct: (name) => guess(name, PRODUCT, ''),
    guessCategory: (name) => guess(name, CATEGORY, '') || guess(name, PRODUCT, '🍽️'),
  };
})();
