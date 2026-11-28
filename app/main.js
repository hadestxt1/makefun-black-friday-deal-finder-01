// Bargain Beacon's controller: hash routing, search, filters and sorting.
// The board lives at #/ and a deal at #/deal/<id>; the board's filter state
// is written back into the hash, so a filtered view is a shareable link and
// a screenshot can open one directly (for example #/?cat=TVs&sort=discount).
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CATEGORIES, DEALS, STORES } from "./data.js";
import { percentOff, saved } from "./format.js";
import { boardPage, dealPage, missingPage } from "./views.js";

const app = document.getElementById("app");

const SORTS = {
  discount: { label: "biggest discount", run: (a, b) => percentOff(b) - percentOff(a) },
  saving: { label: "biggest saving", run: (a, b) => saved(b) - saved(a) },
  price: { label: "lowest price", run: (a, b) => a.price - b.price },
  name: { label: "name A–Z", run: (a, b) => a.title.localeCompare(b.title) },
};

const MIN_DISCOUNTS = [0, 25, 40, 50, 60];

function readState() {
  const raw = location.hash.replace(/^#\/?/, "");
  const [path, query] = raw.split("?");
  const params = new URLSearchParams(query ?? "");
  return {
    path: path || "",
    q: params.get("q") ?? "",
    cat: params.get("cat") ?? "All",
    store: params.get("store") ?? "All",
    min: Number(params.get("min") ?? 0) || 0,
    sort: SORTS[params.get("sort")] ? params.get("sort") : "discount",
  };
}

function stateHash(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat !== "All") params.set("cat", state.cat);
  if (state.store !== "All") params.set("store", state.store);
  if (state.min) params.set("min", String(state.min));
  if (state.sort !== "discount") params.set("sort", state.sort);
  const query = params.toString();
  return "#/" + (query ? "?" + query : "");
}

function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  const shown = DEALS.filter((d) => {
    if (state.cat !== "All" && d.category !== state.cat) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (percentOff(d) < state.min) return false;
    if (q && `${d.title} ${d.store} ${d.category}`.toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
  return [...shown].sort(SORTS[state.sort].run);
}

function option(value, current, label) {
  const picked = value === current ? " selected" : "";
  return `<option value="${value}"${picked}>${label ?? value}</option>`;
}

function filtersHtml(state) {
  return `<form class="filters" id="filters">
  <label>Search <input type="search" name="q" value="${state.q.replace(/"/g, "&quot;")}" placeholder="Try &quot;airpods&quot; or &quot;TV&quot;"></label>
  <label>Category <select name="cat">${option("All", state.cat, "All categories")}${CATEGORIES.map((c) => option(c, state.cat)).join("")}</select></label>
  <label>Store <select name="store">${option("All", state.store, "All stores")}${STORES.map((s) => option(s, state.store)).join("")}</select></label>
  <label>Min. discount <select name="min">${MIN_DISCOUNTS.map((m) => option(String(m), String(state.min), m === 0 ? "Any discount" : m + "% off or more")).join("")}</select></label>
  <label>Sort by <select name="sort">${Object.entries(SORTS).map(([key, s]) => option(key, state.sort, s.label)).join("")}</select></label>
</form>`;
}

function render() {
  window.__shotReady = false;
  const state = readState();
  const dealMatch = state.path.match(/^deal\/([^/?]+)$/);
  if (dealMatch) {
    const found = DEALS.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Deal not found"} | Bargain Beacon`;
    app.innerHTML = found ? dealPage(found, DEALS) : missingPage();
  } else {
    const shown = applyFilters(state);
    document.title = "Bargain Beacon — Black Friday deals, checked today";
    app.innerHTML = boardPage(shown, DEALS, filtersHtml(state), SORTS[state.sort].label);
    const form = document.getElementById("filters");
    form.addEventListener("input", () => {
      const data = new FormData(form);
      const next = {
        q: String(data.get("q") ?? ""),
        cat: String(data.get("cat") ?? "All"),
        store: String(data.get("store") ?? "All"),
        min: Number(data.get("min") ?? 0) || 0,
        sort: String(data.get("sort") ?? "discount"),
      };
      history.replaceState(null, "", stateHash(next));
      render();
    });
    form.addEventListener("submit", (event) => event.preventDefault());
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
