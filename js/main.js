"use strict";

const storage = {
    read(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? fallback;
        } catch {
            return fallback;
        }
    },
    write(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch {
            return false;
        }
    },
};

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const bagKey = "luxe-bag";
const readBag = () => {
    const stored = storage.read(bagKey, []);
    return Array.isArray(stored) ? stored.filter(item => item && typeof item.id === "string" &&
        typeof item.name === "string" && Number.isFinite(item.price) && item.price >= 0 &&
        Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99) : [];
};

function updateBagCount(bag = readBag()) {
    const count = bag.reduce((total, item) => total + item.quantity, 0);
    document.querySelectorAll(".bag-link").forEach(link => {
        link.querySelector(".bag-count").textContent = count;
        link.setAttribute("aria-label", `View shopping bag, ${count} ${count === 1 ? "item" : "items"}`);
    });
}

updateBagCount();
window.addEventListener("pageshow", () => updateBagCount());
window.addEventListener("storage", event => {
    if (event.key === bagKey || event.key === null) updateBagCount();
});

const menu = document.querySelector(".menu-toggle");
const navigation = document.getElementById("main-nav");

function setMenu(open) {
    navigation.classList.toggle("is-open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
}

menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") === "false"));
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && navigation.classList.contains("is-open")) {
        setMenu(false);
        menu.focus();
    }
});
document.addEventListener("click", event => {
    if (!event.target.closest(".site-header") || event.target.closest(".main-nav a")) setMenu(false);
});
matchMedia("(max-width: 850px)").addEventListener("change", () => setMenu(false));

document.querySelectorAll("dialog").forEach(dialog => {
    dialog.addEventListener("click", event => {
        if (event.target.closest("[data-close]") || event.target === dialog) dialog.close();
    });
});

document.querySelectorAll(".newsletter").forEach(form => {
    form.addEventListener("submit", event => {
        event.preventDefault();
        const email = form.elements.email.value.trim().toLowerCase();
        const saved = storage.read("luxe-newsletter", []);
        const addresses = Array.isArray(saved) ? saved : [];
        const status = form.querySelector(".form-status");

        if (addresses.includes(email)) {
            status.textContent = "This email is already on the demo list in this browser.";
        } else if (storage.write("luxe-newsletter", [...addresses, email])) {
            status.textContent = "Email saved to the demo list in this browser.";
        } else {
            status.textContent = "Your browser could not save this email.";
            return;
        }
        form.reset();
    });
});

const contactForms = [...document.querySelectorAll("[data-inquiry]")];
if (contactForms.length) initContactForms(contactForms);

function initContactForms(forms) {
    const interest = new URLSearchParams(location.search).get("interest");
    const easternToday = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
    }).formatToParts();
    const dateParts = Object.fromEntries(easternToday.map(({ type, value }) => [type, value]));

    forms.forEach(form => {
        const type = form.dataset.inquiry;
        const service = form.elements.service;
        const date = form.elements.date;
        if (date) date.min = `${dateParts.year}-${dateParts.month}-${dateParts.day}`;
        if ([...service.options].some(option => option.value === interest)) service.value = interest;
        if (interest === "order" && type === "inquiry") {
            const bag = readBag();
            if (bag.length) {
                form.elements.message.value = "I'd like to confirm availability and delivery for:\n" +
                    bag.map(item => `- ${item.name} × ${item.quantity} (${usd.format(item.price)} each)`).join("\n") +
                    "\n\nDelivery ZIP code: ";
            }
        }

        const download = form.querySelector(".draft-download");
        const status = form.querySelector(".form-status");
        let draftUrl;

        function clearDraft() {
            if (!draftUrl) return;
            URL.revokeObjectURL(draftUrl);
            draftUrl = undefined;
            download.removeAttribute("href");
            download.hidden = true;
            status.textContent = "";
        }

        form.addEventListener("input", clearDraft);
        form.addEventListener("submit", event => {
            event.preventDefault();
            clearDraft();
            const fields = Object.fromEntries(new FormData(form));
            const name = fields.name.trim();
            const message = fields.message?.trim();
            if (!name || (type === "inquiry" && !message)) {
                status.textContent = "Enter your name and check that all required fields are filled in.";
                (!name ? form.elements.name : form.elements.message).focus();
                return;
            }

            const lines = [
                type === "inquiry" ? "Luxe Home Décor inquiry" : "Luxe Home Décor consultation request",
                "",
                `Name: ${name}`,
                `Email: ${fields.email}`,
                `Topic: ${service.selectedOptions[0].textContent}`,
            ];
            if (fields.phone?.trim()) lines.push(`Phone: ${fields.phone.trim()}`);
            if (date) {
                const formatted = new Date(`${fields.date}T12:00:00Z`).toLocaleDateString("en-US", {
                    timeZone: "America/New_York", dateStyle: "long",
                });
                lines.push(`Preferred date: ${formatted}`, `Preferred time: ${fields.time}`);
            }
            if (message) lines.push("", message);
            draftUrl = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }));
            download.href = draftUrl;
            download.download = `luxe-${type}-draft.txt`;
            download.hidden = false;
            status.textContent = "Your draft is ready to download. This demo saves a copy for you to share.";
        });
    });
}
