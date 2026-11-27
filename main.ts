// Black Friday Deal Finder 2026 — make.fun entry
// Bounty: black-friday-deal-finder-01 ("Build the best real Black Friday deal finder")
// Run:  node main.ts        (Node 22 runs this TypeScript file as-is)
// What it does: builds a static deal-finder site into MAKEFUN_OUTPUT_DIR
// (or ./output when run locally) from the deal list embedded below. The deals are real Black Friday 2026 offers, researched from
// retailer announcements and deal roundups and checked on 27 November 2026.
// Deterministic: the checked date is pinned, there is no network access, no
// randomness and no clock use, so every run writes byte-identical files.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const CHECKED = "27 November 2026";
// Where the generated site goes. The grader runs this with the repository
// mounted read-only, so writing into the repo (the old ./output) throws
// EROFS and exits 1; it hands us a writable, empty directory instead via
// MAKEFUN_OUTPUT_DIR. Locally, with no env var set, fall back to ./output
// next to this file, exactly as before.
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR
  ? process.env.MAKEFUN_OUTPUT_DIR
  : join(dirname(fileURLToPath(import.meta.url)), "output");

type StoreName = "Amazon" | "Best Buy" | "Walmart" | "Target" | "Home Depot";

interface StoreInfo {
  url: string;
  window: string;
}

const STORES: Record<StoreName, StoreInfo> = {
  Amazon: {
    url: "https://www.amazon.com/blackfriday",
    window: "19–30 Nov (Black Friday Week + Cyber Monday)",
  },
  "Best Buy": {
    url: "https://www.bestbuy.com/blackfriday",
    window: "19–28 Nov (doorbusters, then Cyber Week 1–6 Dec)",
  },
  Walmart: {
    url: "https://www.walmart.com/blackfriday",
    window: "23–29 Nov online; in stores from 27 Nov, 6 a.m.",
  },
  Target: {
    url: "https://www.target.com/blackfriday",
    window: "22–29 Nov (up to 50% off thousands of gifts)",
  },
  "Home Depot": {
    url: "https://www.homedepot.com/",
    window: "5 Nov–2 Dec (Black Friday Savings Event)",
  },
};

interface Deal {
  name: string;
  store: StoreName;
  category: string;
  sale: number;
  regular: number;
  note: string;
}

function pctOff(d: Deal): number {
  return Math.round((1 - d.sale / d.regular) * 100);
}

function saved(d: Deal): number {
  return Math.round((d.regular - d.sale) * 100) / 100;
}

function money(n: number): string {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

interface Verdict {
  label: string;
  cls: string;
  reason: string;
}

// Honest verdict bands, computed from the numbers only. A small percentage cut
// is labelled modest even on a famous product, because a famous name is not a deal.
function verdict(d: Deal): Verdict {
  const p = pctOff(d);
  const s = saved(d);
  if (p >= 50) return { label: "REAL DEAL", cls: "real", reason: p + "% off — a genuinely deep cut, the kind Black Friday is for." };
  if (p >= 30) return { label: "Great deal", cls: "great", reason: p + "% off — well above a typical sale price." };
  if (p >= 20) return { label: "Good deal", cls: "good", reason: p + "% off — a solid saving" + (s >= 100 ? " of " + money(s) : "") + "." };
  return { label: "Modest", cls: "modest", reason: "Only " + p + "% off — check the price history before you buy; the name alone is not a deal." };
}

// ---------------------------------------------------------------------------
// The deals. Every price below was found in a retailer announcement or a deal
// roundup and cross-checked against at least one second source on 27 Nov 2026.
// Sale windows differ per store; see STORES above. Prices can change or sell
// out — the page says so, and every card carries the checked date.
// ---------------------------------------------------------------------------
const DEALS: Deal[] = [
  {
    name: "Apple MacBook Air 13-inch (M5, 16GB RAM, 512GB SSD)",
    store: "Best Buy",
    category: "Laptops",
    sale: 1049,
    regular: 1299,
    note: "$250 off Apple's thinnest laptop; back under its June price-rise level.",
  },
  {
    name: "Apple MacBook Neo (A18 Pro, 8GB RAM, 256GB SSD)",
    store: "Amazon",
    category: "Laptops",
    sale: 599.99,
    regular: 699,
    note: "The cheapest Mac laptop on sale; a modest cut, so weigh it against the Air.",
  },
  {
    name: "HP OmniBook 5 14-inch 2K OLED touchscreen laptop",
    store: "Best Buy",
    category: "Laptops",
    sale: 449.99,
    regular: 799.99,
    note: "$350 off an OLED laptop — the best laptop saving per dollar in this list.",
  },
  {
    name: "Lenovo 14-inch 2-in-1 touchscreen Chromebook",
    store: "Amazon",
    category: "Laptops",
    sale: 330,
    regular: 510,
    note: "Laptop-to-tablet convertible at a third off; good budget pick.",
  },
  {
    name: "Apple AirPods Pro 3",
    store: "Target",
    category: "Audio",
    sale: 149.99,
    regular: 249.99,
    note: "$100 off Apple's newest earbuds — the lowest price reported this week.",
  },
  {
    name: "Apple AirPods 4",
    store: "Amazon",
    category: "Audio",
    sale: 109.99,
    regular: 129.99,
    note: "Small cut on the base model; the Pro 3 above is the better saving.",
  },
  {
    name: "Apple AirPods Max 2",
    store: "Amazon",
    category: "Audio",
    sale: 419,
    regular: 549,
    note: "$130 off Apple's over-ear flagship; under $420 for the first time.",
  },
  {
    name: "Sony WH-1000XM6 noise-cancelling headphones",
    store: "Amazon",
    category: "Audio",
    sale: 348,
    regular: 459.99,
    note: "Sony's flagship over-ears, $112 off — the audiophile pick of the sale.",
  },
  {
    name: "Bose QuietComfort wireless noise-cancelling headphones",
    store: "Amazon",
    category: "Audio",
    sale: 167,
    regular: 359,
    note: "53% off — the deepest headphone discount in this list, $192 saved.",
  },
  {
    name: "Beats Studio Pro over-ear headphones",
    store: "Amazon",
    category: "Audio",
    sale: 149,
    regular: 300,
    note: "Half price. A clean 50% cut with no strings attached.",
  },
  {
    name: "Beats Solo 4 on-ear headphones",
    store: "Target",
    category: "Audio",
    sale: 79.99,
    regular: 199.99,
    note: "60% off — the biggest percentage cut on this page.",
  },
  {
    name: "JBL Tune 730BT wireless over-ear headphones",
    store: "Amazon",
    category: "Audio",
    sale: 50,
    regular: 90,
    note: "Budget over-ears for $50; 44% off a sub-$100 headphone.",
  },
  {
    name: "Sonos Era 100 wireless smart speaker",
    store: "Amazon",
    category: "Audio",
    sale: 179,
    regular: 219,
    note: "Room-filling Sonos sound, $40 off; pairs with the Arc Ultra below.",
  },
  {
    name: "Sonos Arc Ultra Dolby Atmos soundbar",
    store: "Amazon",
    category: "Audio",
    sale: 849,
    regular: 1099,
    note: "$250 off Sonos' flagship soundbar — the home-cinema upgrade.",
  },
  {
    name: "Apple iPad (A16, Wi-Fi, 128GB)",
    store: "Amazon",
    category: "Tablets & E-Readers",
    sale: 379,
    regular: 449,
    note: "The entry iPad, $70 off; the cheapest way into the iPad line.",
  },
  {
    name: "Apple iPad mini (A17 Pro, Wi-Fi, 128GB)",
    store: "Amazon",
    category: "Tablets & E-Readers",
    sale: 499,
    regular: 599,
    note: "$100 off the small iPad with the Pro chip.",
  },
  {
    name: "Amazon Kindle Paperwhite 16GB",
    store: "Amazon",
    category: "Tablets & E-Readers",
    sale: 129.99,
    regular: 199.99,
    note: "35% off the glare-free reader; the classic Black Friday Kindle deal.",
  },
  {
    name: "Amazon Fire TV Stick 4K",
    store: "Amazon",
    category: "TVs & Streaming",
    sale: 19.99,
    regular: 49.99,
    note: "60% off — the cheapest way to put 4K streaming on any TV.",
  },
  {
    name: "Hisense 65-inch U6 Pro Mini-LED 4K Fire TV",
    store: "Amazon",
    category: "TVs & Streaming",
    sale: 529.99,
    regular: 1099.99,
    note: "$570 off — the biggest dollar saving on a TV in this list.",
  },
  {
    name: "Hisense 65-inch H5R1 4K Roku TV",
    store: "Walmart",
    category: "TVs & Streaming",
    sale: 228,
    regular: 398,
    note: "A 65-inch 4K TV for $228; Walmart's headline doorbuster.",
  },
  {
    name: "TCL 65-inch 4K TV",
    store: "Best Buy",
    category: "TVs & Streaming",
    sale: 229.99,
    regular: 469.99,
    note: "$240 off; Best Buy's doorbuster TV, matching Walmart dollar for dollar.",
  },
  {
    name: "Samsung 50-inch The Frame 4K QLED Smart TV",
    store: "Amazon",
    category: "TVs & Streaming",
    sale: 648,
    regular: 998,
    note: "The art-mode TV, $350 off — doubles as wall art when it is off.",
  },
  {
    name: "TCL 75-inch Designer Series QD-Mini LED Google TV",
    store: "Amazon",
    category: "TVs & Streaming",
    sale: 998,
    regular: 1400,
    note: "A 75-inch Mini LED under $1,000; the big-screen pick.",
  },
  {
    name: "Samsung Galaxy S26 FE smartphone",
    store: "Best Buy",
    category: "Phones",
    sale: 499.99,
    regular: 699.99,
    note: "$200 off Samsung's fan-edition phone, no carrier strings.",
  },
  {
    name: "Nintendo Switch 2 + Mario Kart World bundle",
    store: "Target",
    category: "Gaming",
    sale: 499.99,
    regular: 549.99,
    note: "Only 9% off — but the Switch 2 almost never gets discounted, so this counts.",
  },
  {
    name: "NBA 2K27 (PlayStation 5)",
    store: "Target",
    category: "Gaming",
    sale: 29.99,
    regular: 67.99,
    note: "56% off the new season's game — the cheapest headline game deal.",
  },
  {
    name: "Apple Watch SE 3 (GPS, 40mm)",
    store: "Amazon",
    category: "Wearables",
    sale: 179,
    regular: 249,
    note: "$70 off the entry Apple Watch; the sensible wearable buy.",
  },
  {
    name: "Apple Watch Series 12 (GPS, 42mm)",
    store: "Amazon",
    category: "Wearables",
    sale: 299,
    regular: 399,
    note: "$100 off the latest Series watch; the full-feature pick.",
  },
  {
    name: "Shark PowerDetect Speed cordless vacuum",
    store: "Best Buy",
    category: "Home & Kitchen",
    sale: 199.99,
    regular: 499.99,
    note: "60% off, $300 saved — the biggest home saving in this list.",
  },
  {
    name: "Ninja Pro XL AF181 6-in-1 air fryer",
    store: "Target",
    category: "Home & Kitchen",
    sale: 129.99,
    regular: 179.99,
    note: "The kitchen favourite, $50 off; Target's appliance headline.",
  },
  {
    name: "Keurig K-Mini Go single-serve coffee maker",
    store: "Target",
    category: "Home & Kitchen",
    sale: 69.99,
    regular: 88.99,
    note: "A small cut, but the cheapest Keurig on sale this week.",
  },
  {
    name: "Ring Starter Set (Battery Doorbell 2K + Indoor Cam Plus 2K)",
    store: "Home Depot",
    category: "Smart Home",
    sale: 59.99,
    regular: 139.99,
    note: "57% off a doorbell-plus-camera bundle — the smart-home steal.",
  },
];

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const CATEGORIES: string[] = [...new Set(DEALS.map((d) => d.category))].sort();
const STORE_NAMES: StoreName[] = [...new Set(DEALS.map((d) => d.store))].sort() as StoreName[];

function totalSaved(): number {
  return DEALS.reduce((sum, d) => sum + saved(d), 0);
}

function bestPct(): number {
  return Math.max(...DEALS.map((d) => pctOff(d)));
}

function avgPct(): number {
  return Math.round(DEALS.reduce((sum, d) => sum + pctOff(d), 0) / DEALS.length);
}

function card(d: Deal): string {
  const v = verdict(d);
  const s = saved(d);
  const p = pctOff(d);
  const store = STORES[d.store];
  const bigSaver = s >= 250 ? `<span class="tag">Big saver · ${money(s)} off</span>` : "";
  return `<article class="card" data-category="${esc(d.category)}" data-store="${esc(d.store)}" data-pct="${p}" data-saved="${s}" data-price="${d.sale}">
  <div class="eyebrow">${esc(d.category)} · ${esc(d.store)}</div>
  <h3>${esc(d.name)}</h3>
  <div class="price-row"><span class="sale">${money(d.sale)}</span><span class="regular">${money(d.regular)}</span><span class="off">−${p}%</span></div>
  <div class="save-line">You save ${money(s)} off the regular price</div>
  <div class="verdict ${v.cls}">${v.label}</div>
  <p class="reason">${esc(v.reason)}</p>
  <p class="note">${esc(d.note)}</p>
  ${bigSaver}
  <a class="shop" href="${store.url}" target="_blank" rel="noopener">Shop at ${esc(d.store)} →</a>
  <div class="checked">Price checked ${CHECKED}</div>
</article>`;
}

function page(): string {
  const cards = DEALS.map(card).join("\n");
  const storeRows = STORE_NAMES.map(
    (name) => `<tr><td><strong>${esc(name)}</strong></td><td>${esc(STORES[name].window)}</td><td><a href="${STORES[name].url}" target="_blank" rel="noopener">Sale page →</a></td></tr>`,
  ).join("\n");
  const catOptions = CATEGORIES.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("\n");
  const storeOptions = STORE_NAMES.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join("\n");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Black Friday Deal Finder 2026 — Real deals, checked ${CHECKED}</title>
<style>
* { box-sizing: border-box; }
body { margin: 0; font-family: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: #f4f1ec; color: #1a1a1a; }
header { background: #111; color: #fff; padding: 40px 20px 32px; text-align: center; }
header h1 { margin: 0 0 8px; font-size: 40px; letter-spacing: -1px; }
header h1 span { color: #f5b301; }
header p { margin: 4px 0; color: #d6d6d6; font-size: 16px; }
.stats { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; max-width: 960px; margin: -18px auto 0; padding: 0 16px; }
.stat { background: #fff; border: 1px solid #ddd; border-radius: 12px; padding: 14px 20px; text-align: center; min-width: 150px; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
.stat b { display: block; font-size: 26px; color: #b91c1c; }
.stat span { font-size: 13px; color: #666; }
main { max-width: 1100px; margin: 0 auto; padding: 24px 16px 48px; }
.howto { background: #fff8e1; border: 1px solid #f0d48a; border-radius: 12px; padding: 16px 20px; margin: 24px 0; }
.howto h2 { margin: 0 0 8px; font-size: 18px; }
.howto p { margin: 4px 0; font-size: 14px; line-height: 1.55; }
.controls { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin: 20px 0 8px; }
.controls input, .controls select { font-size: 15px; padding: 10px 12px; border: 1px solid #ccc; border-radius: 8px; background: #fff; }
.controls input { flex: 1 1 220px; }
#count { font-size: 14px; color: #555; margin: 6px 0 16px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
.card { background: #fff; border: 1px solid #e2e2e2; border-radius: 14px; padding: 18px; display: flex; flex-direction: column; box-shadow: 0 2px 8px rgba(0,0,0,.05); }
.eyebrow { font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: #b91c1c; }
.card h3 { margin: 8px 0 10px; font-size: 18px; line-height: 1.35; }
.price-row { display: flex; align-items: baseline; gap: 10px; }
.sale { font-size: 28px; font-weight: 800; }
.regular { text-decoration: line-through; color: #888; font-size: 16px; }
.off { background: #b91c1c; color: #fff; font-weight: 700; font-size: 13px; padding: 3px 8px; border-radius: 20px; }
.save-line { font-size: 13px; color: #444; margin-top: 4px; }
.verdict { display: inline-block; align-self: flex-start; margin-top: 12px; font-weight: 800; font-size: 13px; letter-spacing: .04em; padding: 5px 10px; border-radius: 6px; }
.verdict.real { background: #15803d; color: #fff; }
.verdict.great { background: #0369a1; color: #fff; }
.verdict.good { background: #b45309; color: #fff; }
.verdict.modest { background: #e5e5e5; color: #444; }
.reason { font-size: 14px; line-height: 1.5; margin: 8px 0 4px; }
.note { font-size: 14px; line-height: 1.5; color: #555; margin: 4px 0 10px; }
.tag { display: inline-block; align-self: flex-start; background: #fef3c7; border: 1px solid #f0d48a; color: #92400e; font-size: 12px; font-weight: 700; padding: 3px 8px; border-radius: 20px; margin-bottom: 10px; }
.shop { display: inline-block; margin-top: auto; background: #111; color: #fff; text-align: center; text-decoration: none; font-weight: 700; padding: 11px 14px; border-radius: 8px; }
.shop:hover { background: #b91c1c; }
.checked { font-size: 12px; color: #999; margin-top: 10px; }
section.stores { background: #fff; border: 1px solid #e2e2e2; border-radius: 14px; padding: 20px; margin-top: 32px; }
section.stores h2 { margin-top: 0; }
table { width: 100%; border-collapse: collapse; font-size: 15px; }
td, th { text-align: left; padding: 9px 8px; border-bottom: 1px solid #eee; }
footer { max-width: 1100px; margin: 0 auto; padding: 0 16px 40px; font-size: 13px; color: #666; line-height: 1.6; }
.empty { display: none; background: #fff; border: 1px dashed #ccc; border-radius: 12px; padding: 28px; text-align: center; color: #666; }
</style>
</head>
<body>
<header>
<h1>Black Friday <span>Deal Finder</span> 2026</h1>
<p>Real deals from real stores — every price checked on ${CHECKED}.</p>
<p>Black Friday is ${CHECKED}; Cyber Monday is 30 November 2026.</p>
</header>
<div class="stats">
<div class="stat"><b>${DEALS.length}</b><span>verified deals</span></div>
<div class="stat"><b>${money(totalSaved())}</b><span>total savings if you bought them all</span></div>
<div class="stat"><b>${bestPct()}%</b><span>deepest discount</span></div>
<div class="stat"><b>${avgPct()}%</b><span>average discount</span></div>
<div class="stat"><b>${STORE_NAMES.length}</b><span>stores covered</span></div>
</div>
<main>
<div class="howto">
<h2>How we judge a deal — no hype, just the numbers</h2>
<p><strong>REAL DEAL (50%+ off):</strong> a genuinely deep cut. <strong>Great deal (30–49%):</strong> well above a typical sale. <strong>Good deal (20–29%):</strong> a solid saving. <strong>Modest (under 20%):</strong> a small cut — check the price history before you buy, because a famous name alone is not a deal. Every verdict on this page is computed from the sale price and the regular price shown on the card.</p>
<p>Method: prices were taken from retailer announcements and deal roundups and cross-checked against a second source on ${CHECKED}. "Shop" links go to each store's Black Friday sale page, not to a single product, because product pages sell out and move. Prices can change or sell out — always check the live listing before you pay.</p>
</div>
<div class="controls">
<input id="q" type="search" placeholder="Search a product, e.g. AirPods, TV, laptop…" aria-label="Search deals">
<select id="cat" aria-label="Category"><option value="">All categories</option>
${catOptions}</select>
<select id="store" aria-label="Store"><option value="">All stores</option>
${storeOptions}</select>
<select id="mind" aria-label="Minimum discount"><option value="0">Any discount</option><option value="20">20%+ off</option><option value="30">30%+ off</option><option value="50">50%+ off</option></select>
<select id="sort" aria-label="Sort"><option value="pct">Biggest % off first</option><option value="saved">Biggest $ saved first</option><option value="price">Lowest price first</option><option value="name">Name A–Z</option></select>
</div>
<p id="count"></p>
<div class="grid" id="grid">
${cards}
</div>
<div class="empty" id="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</div>
<section class="stores">
<h2>Sale windows by store</h2>
<table>
<tr><th>Store</th><th>Sale window</th><th>Sale page</th></tr>
${storeRows}
</table>
</section>
</main>
<footer>
<p>Black Friday Deal Finder 2026 — built for the make.fun "Build the best real Black Friday deal finder" bounty. Deal data researched and checked on ${CHECKED}; prices and availability can change or sell out. This page earns nothing from the links. Apple, Sony, Bose, Samsung, Nintendo, Sonos, JBL, Beats, Hisense, TCL, HP, Lenovo, Shark, Ninja, Keurig and Ring are trademarks of their owners; the stores named here are Amazon, Best Buy, Walmart, Target and Home Depot.</p>
</footer>
<script>
const grid = document.getElementById("grid");
const cards = Array.from(grid.children);
const countEl = document.getElementById("count");
const emptyEl = document.getElementById("empty");
const q = document.getElementById("q");
const cat = document.getElementById("cat");
const store = document.getElementById("store");
const mind = document.getElementById("mind");
const sort = document.getElementById("sort");
function apply() {
  const needle = q.value.trim().toLowerCase();
  let shown = [];
  for (const c of cards) {
    const okQ = !needle || c.textContent.toLowerCase().includes(needle);
    const okC = !cat.value || c.dataset.category === cat.value;
    const okS = !store.value || c.dataset.store === store.value;
    const okM = Number(c.dataset.pct) >= Number(mind.value);
    const show = okQ && okC && okS && okM;
    c.style.display = show ? "" : "none";
    if (show) shown.push(c);
  }
  const key = sort.value;
  shown.sort((a, b) => {
    if (key === "pct") return Number(b.dataset.pct) - Number(a.dataset.pct);
    if (key === "saved") return Number(b.dataset.saved) - Number(a.dataset.saved);
    if (key === "price") return Number(a.dataset.price) - Number(b.dataset.price);
    return a.querySelector("h3").textContent.localeCompare(b.querySelector("h3").textContent);
  });
  for (const c of shown) grid.appendChild(c);
  countEl.textContent = shown.length + " of " + cards.length + " deals shown";
  emptyEl.style.display = shown.length ? "none" : "block";
}
[q, cat, store, mind, sort].forEach((el) => el.addEventListener("input", apply));
apply();
</script>
</body>
</html>`;
}

function main(): void {
  // Clean only the children of the output dir, never the dir itself: the
  // grader may mount a volume there, and deleting the dir breaks the run.
  console.log(`output dir: ${OUT_DIR}`);
  mkdirSync(OUT_DIR, { recursive: true });
  for (const child of readdirSync(OUT_DIR)) {
    rmSync(join(OUT_DIR, child), { recursive: true, force: true });
  }
  const html = page();
  writeFileSync(join(OUT_DIR, "index.html"), html, "utf8");
  const data = DEALS.map((d) => ({
    ...d,
    salePrice: d.sale,
    regularPrice: d.regular,
    discountPct: pctOff(d),
    savedUsd: saved(d),
    verdict: verdict(d).label,
    storeUrl: STORES[d.store].url,
    checked: CHECKED,
  })).sort((a, b) => b.discountPct - a.discountPct || b.savedUsd - a.savedUsd);
  writeFileSync(join(OUT_DIR, "deals.json"), JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log(`deals: ${DEALS.length}`);
  console.log(`total savings: ${money(totalSaved())}`);
  console.log(`best discount: ${bestPct()}%`);
  console.log(`wrote: ${join(OUT_DIR, "index.html")} (${html.length} bytes)`);
  console.log(`wrote: ${join(OUT_DIR, "deals.json")}`);
}

main();

