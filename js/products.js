"use strict";

const cards = [...document.querySelectorAll("[data-product]")];
const grid = document.getElementById("products-grid");
const categories = [...document.querySelectorAll("[data-category-filter]")];
const search = document.getElementById("catalog-search");
const color = document.getElementById("color-filter");
const sort = document.getElementById("sort-filter");
const savedFilter = document.getElementById("saved-filter");
const savedCount = document.getElementById("saved-count");
const count = document.getElementById("product-count");
const empty = document.getElementById("empty-products");
const loadMore = document.getElementById("load-more");
const status = document.getElementById("shop-status");
const favoritesKey = "luxe-saved";
const savedProducts = storage.read(favoritesKey, []);
const favorites = new Set(Array.isArray(savedProducts) ? savedProducts : []);
let bag = readBag();
const pageSize = 9;
let limit = pageSize;
let savedOnly = false;
const params = new URLSearchParams(location.search);
const featuredPiece = cards.find(card => card.dataset.product === params.get("piece"));
let category = categories.map(button => button.dataset.categoryFilter).includes(params.get("category")) ?
    params.get("category") : "all";
if (featuredPiece) {
    category = featuredPiece.dataset.category;
}

function cardName(card) {
    return card.querySelector("h2").textContent;
}

function updateCatalog() {
    const term = search.value.trim().toLowerCase();
    const matches = cards.filter(card =>
        (category === "all" || card.dataset.category === category) &&
        (!color.value || card.dataset.color === color.value.toLowerCase()) &&
        (!savedOnly || favorites.has(card.dataset.product)) &&
        (!term || `${cardName(card)} ${card.querySelector(".product-description").textContent} ${card.querySelector(".product-category").textContent} ${card.dataset.color}`.toLowerCase().includes(term))
    );

    if (sort.value === "price-low") matches.sort((a, b) => a.dataset.price - b.dataset.price);
    if (sort.value === "price-high") matches.sort((a, b) => b.dataset.price - a.dataset.price);
    if (sort.value === "name") matches.sort((a, b) => cardName(a).localeCompare(cardName(b), "en-US"));

    const visible = matches.slice(0, limit);
    cards.forEach(card => { card.hidden = !visible.includes(card); });
    if (visible.some((card, index) => grid.children[index] !== card)) {
        const active = document.activeElement;
        grid.prepend(...visible);
        if (active instanceof HTMLElement && grid.contains(active) && !active.closest("[hidden]")) {
            active.focus({ preventScroll: true });
        }
    }

    categories.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.categoryFilter === category)));
    count.textContent = `Showing ${visible.length} of ${matches.length} ${matches.length === 1 ? "piece" : "pieces"}`;
    empty.hidden = matches.length !== 0;
    loadMore.hidden = matches.length <= limit;
    savedCount.textContent = cards.filter(card => favorites.has(card.dataset.product)).length;
}

function changeFilters() {
    limit = pageSize;
    updateCatalog();
}

categories.forEach(button => button.addEventListener("click", () => {
    category = button.dataset.categoryFilter;
    changeFilters();
}));
search.addEventListener("input", changeFilters);
color.addEventListener("change", changeFilters);
sort.addEventListener("change", changeFilters);
savedFilter.addEventListener("click", () => {
    savedOnly = !savedOnly;
    savedFilter.setAttribute("aria-pressed", String(savedOnly));
    changeFilters();
});
document.getElementById("reset-filters").addEventListener("click", () => {
    category = "all";
    search.value = "";
    color.value = "";
    sort.value = "featured";
    savedOnly = false;
    savedFilter.setAttribute("aria-pressed", "false");
    changeFilters();
    search.focus();
});
loadMore.addEventListener("click", () => {
    const previousLimit = limit;
    limit += pageSize;
    updateCatalog();
    [...grid.querySelectorAll(".product-card:not([hidden])")][previousLimit]?.querySelector("[data-quick-view]")?.focus();
});

const quick = document.getElementById("quick-view");
const quickStatus = document.getElementById("quick-status");
const bagDialog = document.getElementById("bag");
const bagItems = document.getElementById("bag-items");
const bagEmpty = document.getElementById("bag-empty");
const bagSummary = document.getElementById("bag-summary");
const bagLink = document.querySelector(".bag-link");
let selected;

function updateFavorite(card) {
    const favorite = card.querySelector("[data-favorite]");
    const saved = favorites.has(card.dataset.product);
    favorite.setAttribute("aria-pressed", String(saved));
    favorite.setAttribute("aria-label", `${saved ? "Remove from saved pieces:" : "Save"} ${cardName(card)}`);
}

function updateBagControls() {
    updateBagCount(bag);
    cards.forEach(card => {
        const item = bag.find(entry => entry.id === card.dataset.product);
        const button = card.querySelector("[data-add]");
        button.textContent = item ? `In bag (${item.quantity}) · Add one` : "Add to bag +";
        button.setAttribute("aria-label", item ? `Add another ${cardName(card)}` : `Add ${cardName(card)} to bag`);
    });
}

function showQuickView(card) {
    selected = card;
    const image = card.querySelector("img").cloneNode();
    image.alt = cardName(card);
    image.loading = "eager";
    quick.querySelector(".quick-image").replaceChildren(image);
    quick.querySelector("#quick-title").textContent = cardName(card);
    quick.querySelector(".quick-category").textContent = card.querySelector(".product-category").textContent;
    quick.querySelector(".quick-description").textContent = card.querySelector(".product-description").textContent;
    quick.querySelector(".quick-price").replaceChildren(...[...card.querySelector(".product-price").childNodes].map(node => node.cloneNode(true)));
    const finish = card.dataset.color;
    quick.querySelector(".quick-color").textContent = `Color: ${finish[0].toUpperCase() + finish.slice(1)}`;
    quickStatus.textContent = "";
    quick.showModal();
}

function addToBag(card, feedback) {
    const id = card.dataset.product;
    const existing = bag.find(item => item.id === id);
    if (existing?.quantity === 99) {
        feedback.textContent = "Maximum quantity reached for this piece.";
        return;
    }
    if (existing) {
        existing.quantity++;
    } else {
        bag.push({ id, name: cardName(card), price: Number(card.dataset.price), quantity: 1 });
    }
    const persisted = storage.write(bagKey, bag);
    updateBagControls();
    feedback.textContent = persisted ? `${cardName(card)} added to your bag.` :
        `${cardName(card)} added for this page. Browser storage is unavailable.`;
}

cards.forEach(card => {
    updateFavorite(card);
    card.querySelector("[data-quick-view]").addEventListener("click", () => showQuickView(card));
    card.querySelector("[data-add]").addEventListener("click", () => addToBag(card, status));
    card.querySelector("[data-favorite]").addEventListener("click", () => {
        const id = card.dataset.product;
        if (favorites.has(id)) favorites.delete(id); else favorites.add(id);
        const persisted = storage.write(favoritesKey, [...favorites]);
        updateFavorite(card);
        updateCatalog();
        if (card.hidden) savedFilter.focus();
        status.textContent = persisted ? "" : "Browser storage is unavailable. Saved pieces will reset when you leave this page.";
    });
});
document.getElementById("quick-add").addEventListener("click", () => addToBag(selected, quickStatus));

function quantityButton(item, change) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "icon-button";
    button.textContent = change === 1 ? "+" : "−";
    button.dataset.id = item.id;
    button.dataset.change = change;
    button.setAttribute("aria-label", `${change === 1 ? "Add one" : item.quantity === 1 ? "Remove" : "Remove one"} ${item.name}`);
    button.disabled = change === 1 && item.quantity >= 99;
    return button;
}

function renderBag() {
    bagItems.replaceChildren();
    bag.forEach(item => {
        const row = document.createElement("li");
        const name = document.createElement("strong");
        const pricing = document.createElement("p");
        const details = document.createElement("div");
        const quantity = document.createElement("div");
        const amount = document.createElement("output");
        name.textContent = item.name;
        pricing.textContent = usd.format(item.price) + " each";
        pricing.className = "small";
        details.append(name, pricing);
        quantity.className = "bag-quantity";
        amount.value = item.quantity;
        amount.setAttribute("aria-label", "Quantity");
        quantity.append(quantityButton(item, -1), amount, quantityButton(item, 1));
        row.append(details, quantity);
        bagItems.append(row);
    });
    bagEmpty.hidden = bag.length > 0;
    bagSummary.hidden = bag.length === 0;
    document.getElementById("bag-total").textContent = usd.format(bag.reduce((total, item) => total + item.price * item.quantity, 0));
}

bagItems.addEventListener("click", event => {
    const button = event.target.closest("[data-change]");
    if (!button) return;
    const index = bag.findIndex(item => item.id === button.dataset.id);
    if (index < 0) return;
    bag[index].quantity += Number(button.dataset.change);
    if (!bag[index].quantity) bag.splice(index, 1);
    storage.write(bagKey, bag);
    updateBagControls();
    renderBag();
    const updated = [...bagItems.querySelectorAll("[data-change]")].find(control =>
        control.dataset.id === button.dataset.id && control.dataset.change === button.dataset.change && !control.disabled
    );
    (updated || bagItems.querySelector("button") || bagDialog.querySelector(".bag-back")).focus();
});

function openBag() {
    renderBag();
    bagDialog.showModal();
}
bagLink.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openBag();
});
bagDialog.addEventListener("close", () => {
    if (document.activeElement === document.body) bagLink.focus();
});
window.addEventListener("storage", event => {
    if (event.key !== bagKey && event.key !== null) return;
    bag = readBag();
    updateBagControls();
    if (bagDialog.open) renderBag();
});
window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    bag = readBag();
    updateBagControls();
    if (bagDialog.open) renderBag();
});

updateCatalog();
updateBagControls();
if (params.get("view") === "bag") {
    openBag();
} else if (featuredPiece) {
    featuredPiece.querySelector("[data-quick-view]").focus({ preventScroll: true });
    showQuickView(featuredPiece);
}
if (location.hash === "#catalog-search") search.focus({ preventScroll: true });
