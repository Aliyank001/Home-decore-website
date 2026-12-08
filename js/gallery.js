"use strict";

const roomFilters = [...document.querySelectorAll("[data-room-filter]")];
const roomCards = [...document.querySelectorAll("[data-room]")];
const roomCount = document.getElementById("room-count");
const lightbox = document.getElementById("lightbox");
const lightboxPhoto = lightbox.querySelector(".lightbox-photo");
const lightboxTitle = document.getElementById("lightbox-title");
const previousRoom = document.getElementById("lightbox-prev");
const nextRoom = document.getElementById("lightbox-next");
let visibleRooms = roomCards;
let activeRoom = 0;

function filterRooms(room) {
    const valid = roomFilters.some(button => button.dataset.roomFilter === room);
    const selection = valid ? room : "all";
    visibleRooms = roomCards.filter(card => selection === "all" || card.dataset.room === selection);
    roomCards.forEach(card => { card.hidden = !visibleRooms.includes(card); });
    roomFilters.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.roomFilter === selection)));
    roomCount.textContent = `${visibleRooms.length} ${visibleRooms.length === 1 ? "room" : "rooms"}`;
}

function showRoom(index) {
    activeRoom = (index + visibleRooms.length) % visibleRooms.length;
    const card = visibleRooms[activeRoom];
    const image = card.querySelector("img").cloneNode();
    image.loading = "eager";
    image.alt = card.querySelector("h2").textContent;
    lightboxTitle.textContent = image.alt;
    lightboxPhoto.replaceChildren(image);
    previousRoom.disabled = visibleRooms.length < 2;
    nextRoom.disabled = visibleRooms.length < 2;
}

roomFilters.forEach(button => button.addEventListener("click", () => filterRooms(button.dataset.roomFilter)));
roomCards.forEach(card => card.querySelector("button").addEventListener("click", () => {
    showRoom(visibleRooms.indexOf(card));
    lightbox.showModal();
}));
previousRoom.addEventListener("click", () => showRoom(activeRoom - 1));
nextRoom.addEventListener("click", () => showRoom(activeRoom + 1));
lightbox.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        showRoom(activeRoom + (event.key === "ArrowLeft" ? -1 : 1));
    }
});
document.querySelectorAll(".comparison-card").forEach(card => {
    const range = card.querySelector("input");
    const comparison = card.querySelector(".comparison");
    const update = () => comparison.style.setProperty("--reveal", `${range.value}%`);
    range.addEventListener("input", update);
    update();
});
filterRooms(new URLSearchParams(location.search).get("room"));
