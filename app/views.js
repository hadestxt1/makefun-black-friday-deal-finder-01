// HTML for every page of the deal board, built from the deal data.
// Every value from the data is escaped before it reaches the page.

import { checkedLabel, escapeHtml, money, percentOff, saved } from "./format.js";
import { verdictOf } from "./verdict.js";

export function dealCard(d) {
  const v = verdictOf(d);
  const off = percentOff(d);
  return `<article class="card">
  <div class="card-top"><span class="store">${escapeHtml(d.store)}</span><span class="verdict verdict-${escapeHtml(d.verdict)}">${escapeHtml(v.label)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escapeHtml(d.title)}</a></h3>
  <p class="cat">${escapeHtml(d.category)}</p>
  <p class="price">${money(d.price)} <s>${money(d.was)}</s> <span class="off">${off}% off</span></p>
  <p class="save">You save ${money(saved(d))}</p>
  <p class="meta">Checked ${checkedLabel(d.checked)}</p>
  <p class="store-link"><a href="${escapeHtml(d.url)}" rel="noopener" target="_blank">View at ${escapeHtml(d.store)} &rarr;</a></p>
</article>`;
}

export function boardStats(deals) {
  const totalSaved = deals.reduce((sum, d) => sum + saved(d), 0);
  const avgOff = Math.round(deals.reduce((sum, d) => sum + percentOff(d), 0) / deals.length);
  const newLows = deals.filter((d) => d.verdict === "new-low").length;
  return `<section class="stats" aria-label="Board summary">
  <div><strong>${deals.length}</strong><span>deals checked</span></div>
  <div><strong>${avgOff}%</strong><span>average discount</span></div>
  <div><strong>${money(Math.round(totalSaved))}</strong><span>total savings</span></div>
  <div><strong>${newLows}</strong><span>new lows</span></div>
</section>`;
}

export function boardPage(shown, all, filtersHtml, sortLabel) {
  const cards = shown.map(dealCard).join("\n");
  const body = shown.length === 0 ? emptyPage() : `<div class="grid">${cards}</div>`;
  return `${boardStats(all)}
<h1>Black Friday deals, checked today</h1>
<p class="lede">Real prices from real stores, read on 28 Nov 2026. Every deal shows its sale price, its usual price, when it was checked and where it was read — plus an honest call on whether it is really a deal.</p>
${filtersHtml}
<p class="count" role="status">Showing ${shown.length} of ${all.length} deals — sorted by ${escapeHtml(sortLabel)}</p>
${body}`;
}

export function dealPage(d, siblings) {
  const v = verdictOf(d);
  const off = percentOff(d);
  const others = siblings.filter((x) => x.id !== d.id && x.category === d.category).slice(0, 3);
  const more = others.length
    ? `<section class="more"><h2>More ${escapeHtml(d.category)} deals</h2><div class="grid">${others.map(dealCard).join("\n")}</div></section>`
    : "";
  const also = d.alsoAt
    ? `<dt>Also at</dt><dd>${escapeHtml(d.alsoAt)}</dd>`
    : "";
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escapeHtml(d.store)}</span><span class="verdict verdict-${escapeHtml(d.verdict)}">${escapeHtml(v.label)}</span></div>
  <h1>${escapeHtml(d.title)}</h1>
  <p class="verdict-why"><strong>${escapeHtml(v.label)}:</strong> ${escapeHtml(d.evidence)}</p>
  <p class="price big">${money(d.price)} <s>${money(d.was)}</s> <span class="off">${off}% off</span></p>
  <p class="save big">You save ${money(saved(d))}</p>
  <dl>
    <dt>Store</dt><dd>${escapeHtml(d.store)}</dd>
    <dt>Category</dt><dd>${escapeHtml(d.category)}</dd>
    <dt>Checked</dt><dd>${checkedLabel(d.checked)}</dd>
    <dt>Read in</dt><dd>${escapeHtml(d.source)}</dd>
    ${also}
  </dl>
  <p class="store-link big"><a href="${escapeHtml(d.url)}" rel="noopener" target="_blank">Find it at ${escapeHtml(d.store)} &rarr;</a></p>
  <p class="note">Prices change fast on Black Friday weekend. The price above is what the named source showed when this board checked it — confirm it at the store before you buy.</p>
</article>
${more}`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}

export function emptyPage() {
  return `<p class="empty">No deal matches those filters. <a href="#/">Clear the filters</a>.</p>`;
}
